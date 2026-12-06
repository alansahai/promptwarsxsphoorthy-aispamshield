import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as healthGet } from "@/app/api/health/route";
import { POST as analyzePost } from "@/app/api/analyze/route";
import { analyzeWithGemini, type GeminiClientLike } from "@/lib/ai/geminiClient";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import { runLocalHeuristics } from "@/lib/heuristics/engine";
import { mergeHeuristicAndAiResults } from "@/lib/heuristics/merge";
import { validateImageUpload } from "@/lib/security/imageValidation";
import { extractClientIp } from "@/lib/security/ip";
import { LruTtlCache } from "@/lib/security/lruCache";
import { SlidingWindowRateLimiter } from "@/lib/security/rateLimiter";

describe("GET /api/health and POST /api/analyze entrypoint", () => {
  const originalKey = process.env.GEMINI_API_KEY;

  afterEach(() => {
    process.env.GEMINI_API_KEY = originalKey;
  });

  it("reports aiConfigured accurately without exposing secrets", async () => {
    process.env.GEMINI_API_KEY = "";
    const resUnset = await healthGet();
    expect(resUnset.status).toBe(200);
    expect(await resUnset.json()).toEqual({ status: "ok", aiConfigured: false });

    process.env.GEMINI_API_KEY = "secret-key-value";
    const resSet = await healthGet();
    const jsonSet = (await resSet.json()) as { status: string; aiConfigured: boolean };
    expect(jsonSet).toEqual({ status: "ok", aiConfigured: true });
    expect(JSON.stringify(jsonSet)).not.toContain("secret-key-value");
  });

  it("wires POST /api/analyze cleanly in rules-only mode", async () => {
    process.env.GEMINI_API_KEY = "";
    const req = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.42" },
      body: JSON.stringify({ mode: "url", url: "https://www.google.com", language: "en" }),
    });
    const res = await analyzePost(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { verdict: string; source: string };
    expect(body.verdict).toBe("Safe");
    expect(body.source).toBe("rules_only");
  });
});

describe("Heuristic engine modes and merge branches", () => {
  it("handles image mode without context and with risky context", () => {
    const noCtx = runLocalHeuristics({
      mode: "image",
      imageBase64: "AAAA",
      imageMimeType: "image/png",
      language: "en",
    });
    expect(noCtx.riskScore).toBe(0);
    expect(noCtx.summary).toContain("Screenshot visual inspection requires AI vision");

    const withCtx = runLocalHeuristics({
      mode: "image",
      imageBase64: "AAAA",
      imageMimeType: "image/png",
      contextText: "Pay Rs 1500 registration fee for work from home job via UPI",
      language: "en",
    });
    expect(withCtx.verdict).not.toBe("Safe");
    expect(withCtx.whatToDoNow[0]).toContain("registration, kit, or training fees");
  });

  it("localizes rules_only fallback summary, guidance, and disclaimer for Tamil and Hindi", () => {
    const tamil = runLocalHeuristics({
      mode: "url",
      url: "https://paypa1-secure-login.com/verify",
      language: "ta",
    });
    expect(tamil.language).toBe("ta");
    expect(tamil.summary).toMatch(/[\u0B80-\u0BFF]/);
    expect(tamil.whatToDoNow[0]).toMatch(/[\u0B80-\u0BFF]/);
    expect(tamil.disclaimer).toMatch(/[\u0B80-\u0BFF]/);

    const hindi = runLocalHeuristics({
      mode: "text",
      text: "Your Amazon order #402-1234567 has shipped.",
      language: "hi",
    });
    expect(hindi.language).toBe("hi");
    expect(hindi.summary).toMatch(/[\u0900-\u097F]/);
    expect(hindi.whatNotToDo[0]).toMatch(/[\u0900-\u097F]/);
    expect(hindi.disclaimer).toMatch(/[\u0900-\u097F]/);
  });

  it("merges matching and distinct AI red flags and preserves Safe guidance", () => {
    const rules = runLocalHeuristics({
      mode: "text",
      text: "Urgent act now!",
      language: "en",
    });
    const merged = mergeHeuristicAndAiResults(
      rules,
      {
        riskScore: 42,
        verdict: "Suspicious",
        scamType: "phishing",
        summary: "Suspicious urgency",
        redFlags: [
          {
            title: "Urgency",
            severity: "high",
            explanation: "Pushes immediate action",
            evidence: "act now",
          },
          {
            title: "Unknown sender",
            severity: "low",
            explanation: "Sender unverified",
            evidence: "Urgent",
          },
        ],
        whatToDoNow: ["Verify sender"],
        whatNotToDo: ["Do not reply"],
        ifAlreadyActed: ["Monitor account"],
        confidence: "medium",
      },
      "en",
    );
    expect(merged.redFlags.some((f) => f.source === "both")).toBe(true);
    expect(merged.confidence).toBe("medium");
  });
});

describe("Gemini prompt builder and multimodal invocation", () => {
  it("formats localized prompts and truncates overly long text", () => {
    const sys = buildSystemPrompt("ta");
    expect(sys).toContain("Tamil");

    const longText = "A".repeat(4000);
    const rules = runLocalHeuristics({ mode: "text", text: "hello", language: "hi" });
    const prompt = buildUserPrompt({ mode: "text", text: longText, language: "hi" }, rules);
    expect(prompt).toContain("[truncated]");

    const imgPrompt = buildUserPrompt(
      {
        mode: "image",
        imageBase64: "data:image/png;base64,AAAA",
        imageMimeType: "image/png",
        contextText: "Check this",
        language: "en",
      },
      rules,
    );
    expect(imgPrompt).toContain("Optional user note:");
  });

  it("sends inlineData for screenshot mode and parses fenced JSON", async () => {
    const generateContent = vi.fn().mockResolvedValue({
      text: '```json\n{"riskScore":82,"verdict":"Dangerous","scamType":"upi_payment_fraud","summary":"Fake QR request","redFlags":[],"whatToDoNow":["Close app"],"whatNotToDo":["Do not enter PIN"],"ifAlreadyActed":["Call 1930"],"confidence":"high","extractedText":"Scan QR to get Rs 5000"}\n```',
    });
    const client: GeminiClientLike = { models: { generateContent } };
    const rules = runLocalHeuristics({
      mode: "image",
      imageBase64: "data:image/png;base64,iVBORw0KGgo=",
      imageMimeType: "image/png",
      language: "en",
    });

    const outcome = await analyzeWithGemini(
      {
        mode: "image",
        imageBase64: "data:image/png;base64,iVBORw0KGgo=",
        imageMimeType: "image/png",
        language: "en",
      },
      rules,
      { apiKey: "test-key", fallbackModel: "", clientFactory: () => client },
    );

    expect(outcome.output?.extractedText).toBe("Scan QR to get Rs 5000");
    const callArg = generateContent.mock.calls[0]?.[0] as { contents: unknown[] };
    expect(Array.isArray(callArg.contents)).toBe(true);
  });
});

describe("Security utility edge cases", () => {
  it("handles invalid base64, unsupported MIME, and empty base64", () => {
    expect(validateImageUpload("!!!", "image/png").valid).toBe(false);
    expect(validateImageUpload("", "image/png").valid).toBe(false);
    expect(validateImageUpload("AAAA", "image/gif").valid).toBe(false);
  });

  it("extracts x-real-ip, rejects spoofed IP tokens, updates LRU entries, and evicts oldest rate-limit keys", () => {
    expect(extractClientIp(new Headers({ "x-real-ip": "198.51.100.77" }))).toBe("198.51.100.77");
    expect(extractClientIp(new Headers({ "x-forwarded-for": "not-an-ip, 203.0.113.5" }))).toBe(
      "203.0.113.5",
    );
    expect(extractClientIp(new Headers({ "x-forwarded-for": "garbage" }))).toBe("unknown");

    const cache = new LruTtlCache<string>(2, 1000);
    cache.set("k1", "v1", 0);
    cache.set("k1", "v2", 10);
    expect(cache.get("k1", 20)).toBe("v2");
    cache.clear();
    expect(cache.get("k1", 20)).toBeUndefined();

    const limiter = new SlidingWindowRateLimiter({
      maxRequests: 2,
      windowMs: 1000,
      maxTrackedKeys: 2,
    });
    limiter.consume("ip1", 100);
    limiter.consume("ip2", 200);
    limiter.consume("ip3", 300); // triggers maxTrackedKeys eviction
    expect(limiter.consume("ip1", 2000).allowed).toBe(true); // triggers expired pruning
    limiter.reset();
    expect(limiter.consume("ip1", 2100).remaining).toBe(1);
  });
});
