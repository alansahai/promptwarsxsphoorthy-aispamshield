import { NextResponse } from "next/server";
import { MAX_REQUEST_BODY_BYTES } from "@/config/constants";
import { analyzeWithGemini, type GeminiDependencies } from "@/lib/ai/geminiClient";
import { runLocalHeuristics } from "@/lib/heuristics/engine";
import { mergeHeuristicAndAiResults } from "@/lib/heuristics/merge";
import {
  AnalysisRequestSchema,
  type AnalysisRequest,
  type AnalysisResult,
} from "@/lib/schemas/analysis";
import { validateImageUpload } from "@/lib/security/imageValidation";
import { extractClientIp } from "@/lib/security/ip";
import { hashCacheKey, LruTtlCache } from "@/lib/security/lruCache";
import { apiRateLimiter, type SlidingWindowRateLimiter } from "@/lib/security/rateLimiter";

export const runtime = "nodejs";
export const maxDuration = 30;

export const analysisCache = new LruTtlCache<AnalysisResult>();

export interface AnalyzeRouteDependencies {
  rateLimiter?: SlidingWindowRateLimiter;
  cache?: LruTtlCache<AnalysisResult>;
  geminiDeps?: GeminiDependencies;
}

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

function buildInputCacheParts(request: AnalysisRequest): string[] {
  if (request.mode === "text") {
    return ["text", request.language, request.text.trim().replace(/\s+/g, " ")];
  }
  if (request.mode === "url") {
    return ["url", request.language, request.url.trim()];
  }
  return [
    "image",
    request.language,
    request.imageMimeType,
    request.imageBase64.slice(0, 2048),
    String(request.imageBase64.length),
    request.contextText?.trim() ?? "",
  ];
}

function errorResponse(
  message: string,
  status: number,
  extraHeaders?: Record<string, string>,
): NextResponse {
  return NextResponse.json(
    { error: message },
    { status, headers: { ...NO_STORE_HEADERS, ...extraHeaders } },
  );
}

function checkTransportGuards(request: Request): NextResponse | null {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) {
    return errorResponse("Content-Type must be application/json.", 415);
  }
  const declaredLen = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLen) && declaredLen > MAX_REQUEST_BODY_BYTES) {
    return errorResponse("Request body exceeds the 6 MB maximum size.", 413);
  }
  return null;
}

async function readBoundedJson(
  request: Request,
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const rawText = await request.text();
  if (Buffer.byteLength(rawText, "utf8") > MAX_REQUEST_BODY_BYTES) {
    return {
      ok: false,
      response: errorResponse("Request body exceeds the 6 MB maximum size.", 413),
    };
  }
  try {
    return { ok: true, data: JSON.parse(rawText) as unknown };
  } catch {
    return { ok: false, response: errorResponse("Invalid JSON request body.", 400) };
  }
}

async function parseAndValidateRequest(
  request: Request,
): Promise<{ ok: true; data: AnalysisRequest } | { ok: false; response: NextResponse }> {
  const guardError = checkTransportGuards(request);
  if (guardError) return { ok: false, response: guardError };

  const jsonRead = await readBoundedJson(request);
  if (!jsonRead.ok) return jsonRead;

  const parsed = AnalysisRequestSchema.safeParse(jsonRead.data);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Invalid analysis input.";
    return { ok: false, response: errorResponse(msg, 400) };
  }

  if (parsed.data.mode === "image") {
    const imgCheck = validateImageUpload(parsed.data.imageBase64, parsed.data.imageMimeType);
    if (!imgCheck.valid) return { ok: false, response: errorResponse(imgCheck.error, 400) };
  }

  return { ok: true, data: parsed.data };
}

async function runAnalysisPipeline(
  validRequest: AnalysisRequest,
  cache: LruTtlCache<AnalysisResult>,
  geminiDeps?: GeminiDependencies,
): Promise<AnalysisResult> {
  const cacheKey = hashCacheKey(buildInputCacheParts(validRequest));
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const ruleResult = runLocalHeuristics(validRequest);
  const aiOutcome = await analyzeWithGemini(validRequest, ruleResult, geminiDeps);
  const merged = mergeHeuristicAndAiResults(
    ruleResult,
    aiOutcome.output,
    validRequest.language,
    aiOutcome.fallbackReason,
  );

  const hasApiKey = Boolean((geminiDeps?.apiKey ?? process.env.GEMINI_API_KEY ?? "").trim());
  if (merged.source === "ai_plus_rules" || !hasApiKey) {
    cache.set(cacheKey, merged);
  }
  return merged;
}

/**
 * Core request processor extracted for unit/route testing with injected dependencies.
 */
export async function handleAnalyzeRequest(
  request: Request,
  deps: AnalyzeRouteDependencies = {},
): Promise<NextResponse> {
  if (request.method !== "POST") {
    return errorResponse("Method not allowed.", 405, { Allow: "POST" });
  }

  const rateLimiter = deps.rateLimiter ?? apiRateLimiter;
  const decision = rateLimiter.consume(extractClientIp(request.headers));
  if (!decision.allowed) {
    return errorResponse("Too many analysis requests. Please wait a moment and try again.", 429, {
      "Retry-After": String(decision.retryAfterSeconds),
    });
  }

  const parsed = await parseAndValidateRequest(request);
  if (!parsed.ok) return parsed.response;

  const result = await runAnalysisPipeline(
    parsed.data,
    deps.cache ?? analysisCache,
    deps.geminiDeps,
  );
  return NextResponse.json(result, { status: 200, headers: NO_STORE_HEADERS });
}

function methodNotAllowed(): NextResponse {
  return errorResponse("Method not allowed.", 405, { Allow: "POST" });
}

/**
 * POST /api/analyze — analyzes text, URL, or screenshot inputs using deterministic heuristics + Gemini.
 */
export async function POST(request: Request): Promise<NextResponse> {
  return handleAnalyzeRequest(request);
}

/** Rejects GET with HTTP 405. */
export function GET(): NextResponse {
  return methodNotAllowed();
}

/** Rejects OPTIONS with HTTP 405. */
export function OPTIONS(): NextResponse {
  return methodNotAllowed();
}
