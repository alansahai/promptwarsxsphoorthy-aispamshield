import { GoogleGenAI, ThinkingLevel, type ThinkingConfig } from "@google/genai";
import {
  AI_MAX_RETRIES,
  AI_TIMEOUT_MS,
  DEFAULT_GEMINI_FALLBACK_MODEL,
  DEFAULT_GEMINI_MODEL,
} from "@/config/constants";
import { GEMINI_RESPONSE_SCHEMA } from "@/lib/ai/geminiSchema";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/ai/prompt";
import {
  GeminiAnalysisOutputSchema,
  type AnalysisRequest,
  type AnalysisResult,
  type GeminiAnalysisOutput,
} from "@/lib/schemas/analysis";

export interface GeminiClientLike {
  models: {
    generateContent: (params: {
      model: string;
      contents: unknown;
      config?: Record<string, unknown>;
    }) => Promise<{ text?: string }>;
  };
}

export interface GeminiCallOutcome {
  output: GeminiAnalysisOutput | null;
  fallbackReason?: string;
}

export interface GeminiDependencies {
  apiKey?: string;
  model?: string;
  fallbackModel?: string;
  timeoutMs?: number;
  clientFactory?: (apiKey: string) => GeminiClientLike;
}

interface ModelAttemptParams {
  client: GeminiClientLike;
  model: string;
  systemInstruction: string;
  contents: unknown;
  timeoutMs: number;
}

function buildContents(request: AnalysisRequest, userPrompt: string): unknown {
  if (request.mode !== "image") return userPrompt;
  const data = request.imageBase64.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
  return [{ text: userPrompt }, { inlineData: { data, mimeType: request.imageMimeType } }];
}

function parseAndValidateOutput(rawText: string | undefined): GeminiAnalysisOutput | null {
  if (!rawText) return null;
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    const validated = GeminiAnalysisOutputSchema.safeParse(JSON.parse(cleaned));
    return validated.success ? validated.data : null;
  } catch {
    return null;
  }
}

function buildThinkingConfig(model: string): ThinkingConfig | undefined {
  if (model.startsWith("gemini-3")) {
    return { thinkingLevel: ThinkingLevel.LOW };
  }
  if (model.includes("2.5")) {
    return { thinkingBudget: 0 };
  }
  return undefined;
}

async function callWithTimeout(params: ModelAttemptParams): Promise<{ text?: string }> {
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), params.timeoutMs);
  const thinkingConfig = buildThinkingConfig(params.model);

  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      controller.signal.addEventListener("abort", () => reject(new Error("AI_TIMEOUT")));
    });
    const apiPromise = params.client.models.generateContent({
      model: params.model,
      contents: params.contents,
      config: {
        systemInstruction: params.systemInstruction,
        responseMimeType: "application/json",
        responseSchema: GEMINI_RESPONSE_SCHEMA,
        abortSignal: controller.signal,
        ...(thinkingConfig ? { thinkingConfig } : {}),
      },
    });
    return await Promise.race([apiPromise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutHandle);
  }
}

function resolveModelChain(deps: GeminiDependencies): string[] {
  const primary =
    (deps.model ?? process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
  const secondary = (
    deps.fallbackModel ??
    process.env.GEMINI_FALLBACK_MODEL ??
    DEFAULT_GEMINI_FALLBACK_MODEL
  ).trim();
  return secondary && secondary !== primary ? [primary, secondary] : [primary];
}

async function tryModelWithRetries(
  params: ModelAttemptParams,
): Promise<{ output: GeminiAnalysisOutput | null; timedOut: boolean }> {
  for (let attempt = 0; attempt <= AI_MAX_RETRIES; attempt += 1) {
    try {
      const response = await callWithTimeout(params);
      const validated = parseAndValidateOutput(response.text);
      if (validated) return { output: validated, timedOut: false };
      console.error(
        "[ai-scam-shield] Gemini output failed schema validation on attempt",
        attempt + 1,
      );
    } catch (error) {
      const isTimeout = error instanceof Error && error.message === "AI_TIMEOUT";
      console.error(
        "[ai-scam-shield] Gemini call error:",
        isTimeout ? "AI_TIMEOUT" : "AI_REQUEST_FAILED",
      );
      if (isTimeout) return { output: null, timedOut: true };
    }
  }
  return { output: null, timedOut: false };
}

/**
 * Invokes Google Gemini server-side with structured JSON output, timeout protection,
 * retry on schema validation failure, and model fallback chain (GEMINI_MODEL -> GEMINI_FALLBACK_MODEL).
 * Never throws to callers; falls back gracefully so the local heuristic engine still serves a complete result.
 */
export async function analyzeWithGemini(
  request: AnalysisRequest,
  ruleResult: AnalysisResult,
  deps: GeminiDependencies = {},
): Promise<GeminiCallOutcome> {
  const apiKey = (deps.apiKey ?? process.env.GEMINI_API_KEY ?? "").trim();
  if (!apiKey) {
    return {
      output: null,
      fallbackReason: "AI key is not configured on this server; showing deterministic rule checks.",
    };
  }

  const client: GeminiClientLike = deps.clientFactory
    ? deps.clientFactory(apiKey)
    : (new GoogleGenAI({ apiKey }) as unknown as GeminiClientLike);
  const systemInstruction = buildSystemPrompt(request.language);
  const contents = buildContents(request, buildUserPrompt(request, ruleResult));
  const timeoutMs = deps.timeoutMs ?? AI_TIMEOUT_MS;

  for (const model of resolveModelChain(deps)) {
    const attempt = await tryModelWithRetries({
      client,
      model,
      systemInstruction,
      contents,
      timeoutMs,
    });
    if (attempt.output) return { output: attempt.output };
    if (attempt.timedOut) {
      return {
        output: null,
        fallbackReason: "AI response timed out; showing deterministic rule checks.",
      };
    }
  }

  return {
    output: null,
    fallbackReason: "AI service is temporarily unavailable; showing deterministic rule checks.",
  };
}
