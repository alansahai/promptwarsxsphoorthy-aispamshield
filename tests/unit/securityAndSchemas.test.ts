import { describe, expect, it } from "vitest";
import { MAX_IMAGE_BYTES, MAX_TEXT_LENGTH, MAX_URL_LENGTH } from "@/config/constants";
import { formatResultSummary } from "@/lib/formatSummary";
import { runLocalHeuristics } from "@/lib/heuristics/engine";
import { AnalysisRequestSchema, GeminiAnalysisOutputSchema } from "@/lib/schemas/analysis";
import { detectImageMimeFromMagicBytes, validateImageUpload } from "@/lib/security/imageValidation";
import { extractClientIp } from "@/lib/security/ip";
import { hashCacheKey, LruTtlCache } from "@/lib/security/lruCache";
import { SlidingWindowRateLimiter } from "@/lib/security/rateLimiter";

describe("Input and AI output Zod schemas", () => {
  it("validates valid text, url, and image requests", () => {
    expect(
      AnalysisRequestSchema.safeParse({ mode: "text", text: "Hello", language: "en" }).success,
    ).toBe(true);
    expect(
      AnalysisRequestSchema.safeParse({ mode: "url", url: "https://sbi.co.in", language: "hi" })
        .success,
    ).toBe(true);
    expect(
      AnalysisRequestSchema.safeParse({
        mode: "image",
        imageBase64: "AAAA",
        imageMimeType: "image/png",
        language: "ta",
      }).success,
    ).toBe(true);
  });

  it("rejects empty or oversized inputs", () => {
    expect(AnalysisRequestSchema.safeParse({ mode: "text", text: "   " }).success).toBe(false);
    expect(
      AnalysisRequestSchema.safeParse({ mode: "text", text: "a".repeat(MAX_TEXT_LENGTH + 1) })
        .success,
    ).toBe(false);
    expect(
      AnalysisRequestSchema.safeParse({ mode: "url", url: "a".repeat(MAX_URL_LENGTH + 1) }).success,
    ).toBe(false);
  });

  it("rejects malformed Gemini outputs", () => {
    const badScore = GeminiAnalysisOutputSchema.safeParse({
      riskScore: 150,
      verdict: "Safe",
      scamType: "other",
      summary: "ok",
      redFlags: [],
      whatToDoNow: ["step"],
      whatNotToDo: ["step"],
      ifAlreadyActed: ["step"],
      confidence: "high",
    });
    expect(badScore.success).toBe(false);
  });
});

describe("Image magic-byte and size validation", () => {
  it("accepts valid PNG, JPEG, and WebP signatures", () => {
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    const jpgBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]);
    const webpBytes = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);

    expect(detectImageMimeFromMagicBytes(pngBytes)).toBe("image/png");
    expect(detectImageMimeFromMagicBytes(jpgBytes)).toBe("image/jpeg");
    expect(detectImageMimeFromMagicBytes(webpBytes)).toBe("image/webp");

    const validPng = validateImageUpload(Buffer.from(pngBytes).toString("base64"), "image/png");
    expect(validPng.valid).toBe(true);
  });

  it("rejects spoofed MIME types, non-image payloads, and >4MB files", () => {
    const fakePng = Buffer.from("<script>alert(1)</script>").toString("base64");
    expect(validateImageUpload(fakePng, "image/png").valid).toBe(false);

    const jpgBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    const mismatch = validateImageUpload(Buffer.from(jpgBytes).toString("base64"), "image/png");
    expect(mismatch.valid).toBe(false);

    const oversized = Buffer.alloc(MAX_IMAGE_BYTES + 16);
    oversized.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const tooBig = validateImageUpload(oversized.toString("base64"), "image/png");
    expect(tooBig.valid).toBe(false);
  });
});

describe("SlidingWindowRateLimiter", () => {
  it("allows up to maxRequests and blocks excess until window expires", () => {
    const limiter = new SlidingWindowRateLimiter({ windowMs: 10_000, maxRequests: 2 });
    expect(limiter.consume("1.2.3.4", 1000).allowed).toBe(true);
    expect(limiter.consume("1.2.3.4", 2000).allowed).toBe(true);

    const blocked = limiter.consume("1.2.3.4", 3000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    const afterWindow = limiter.consume("1.2.3.4", 12_000);
    expect(afterWindow.allowed).toBe(true);
  });
});

describe("LRU TTL cache and IP extraction", () => {
  it("hashes keys deterministically and evicts expired/LRU entries", () => {
    const k1 = hashCacheKey(["text", "en", "hello"]);
    const k2 = hashCacheKey(["text", "en", "hello"]);
    expect(k1).toBe(k2);
    expect(k1).not.toContain("hello");

    const cache = new LruTtlCache<string>(2, 1000);
    cache.set("a", "1", 0);
    cache.set("b", "2", 0);
    expect(cache.get("a", 100)).toBe("1"); // promote "a"
    cache.set("c", "3", 100); // evicts "b"
    expect(cache.get("b", 100)).toBeUndefined();
    expect(cache.get("a", 1500)).toBeUndefined(); // expired
  });

  it("extracts client IP from proxy headers", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" });
    expect(extractClientIp(headers)).toBe("203.0.113.9");
    expect(extractClientIp(new Headers())).toBe("unknown");
  });
});

describe("formatResultSummary", () => {
  it("produces a plain-text summary including India reporting resources", () => {
    const result = runLocalHeuristics({
      mode: "text",
      text: "Share OTP at http://sbi-kyc.xyz",
      language: "en",
    });
    const text = formatResultSummary(result);
    expect(text).toContain("AI Scam Shield");
    expect(text).toContain("1930");
    expect(text).toContain("cybercrime.gov.in");
    expect(text).toContain("sancharsaathi.gov.in");
  });
});
