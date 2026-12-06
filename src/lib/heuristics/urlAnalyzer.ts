import type { ProtectedBrand } from "@/config/brands";
import {
  checkAtTrick,
  checkHomograph,
  checkIpHost,
  checkLongOrEncoded,
  checkNonHttps,
  checkShortener,
  checkSubdomainDepth,
  checkSuspiciousPath,
  checkSuspiciousTld,
  type UrlCheckContext,
} from "@/lib/heuristics/urlChecks";
import { checkBrandLookalike, findOfficialBrand } from "@/lib/heuristics/urlBrandChecks";
import type { RedFlag, ScamType } from "@/lib/schemas/analysis";

export interface UrlAnalysisFinding {
  normalizedHost: string | null;
  officialBrandMatch: ProtectedBrand | null;
  impersonatedBrand: ProtectedBrand | null;
  scoreDelta: number;
  inferredScamType: ScamType | null;
  redFlags: RedFlag[];
}

const EXPLICIT_URL_REGEX = /\bhttps?:\/\/[^\s<>"'`]+/gi;
const BARE_DOMAIN_URL_REGEX =
  /\b(?:www\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9-]{1,63})*\.(?:com|in|co\.in|gov\.in|org|net|xyz|top|tk|ml|ga|cf|gq|click|loan|win|vip|icu|buzz|work|cam|rest|cfd|sbs|cyou|ly|me|to)(?:\/[^\s<>"'`]*)?/gi;

const URL_CHECKERS = [
  checkAtTrick,
  checkHomograph,
  checkIpHost,
  checkShortener,
  checkSuspiciousTld,
  checkBrandLookalike,
  checkSubdomainDepth,
  checkNonHttps,
  checkLongOrEncoded,
  checkSuspiciousPath,
] as const;

function trimTrailingPunctuation(raw: string): string {
  return raw.replace(/[),.;!?'"\]}>]+$/, "");
}

/**
 * Extracts HTTP(S) URLs and bare suspicious domain links from arbitrary text without making any network calls.
 */
export function extractUrlsFromText(text: string): string[] {
  const found = new Set<string>();
  for (const match of text.matchAll(EXPLICIT_URL_REGEX)) {
    const cleaned = trimTrailingPunctuation(match[0]);
    if (cleaned.length > 0) found.add(cleaned);
  }
  for (const match of text.matchAll(BARE_DOMAIN_URL_REGEX)) {
    const cleaned = trimTrailingPunctuation(match[0]);
    const lower = cleaned.toLowerCase();
    const covered = Array.from(found).some((u) => u.toLowerCase().includes(lower));
    if (!covered && cleaned.length > 0) found.add(cleaned);
  }
  return Array.from(found);
}

interface SpecialUrlParams {
  id: string;
  title: string;
  severity: RedFlag["severity"];
  explanation: string;
  evidence: string;
  scoreDelta: number;
}

function buildSpecialUrlResult(params: SpecialUrlParams): UrlAnalysisFinding {
  const { id, title, severity, explanation, evidence, scoreDelta } = params;
  return {
    normalizedHost: null,
    officialBrandMatch: null,
    impersonatedBrand: null,
    scoreDelta,
    inferredScamType: "phishing",
    redFlags: [{ id, title, severity, explanation, evidence, source: "rules" }],
  };
}

function parseUrlSafely(trimmed: string): URL | null {
  const hasExplicitScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  try {
    return new URL(hasExplicitScheme ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
}

/**
 * Performs offline, string-only security analysis of a URL.
 * Never opens sockets or performs HTTP fetches (prevents SSRF and malware exposure).
 */
export function analyzeUrlString(rawUrl: string): UrlAnalysisFinding {
  const trimmed = rawUrl.trim();
  const lowerRaw = trimmed.toLowerCase();
  if (lowerRaw.startsWith("javascript:") || lowerRaw.startsWith("data:")) {
    return buildSpecialUrlResult({
      id: "url-dangerous-scheme",
      title: "Executable or script link scheme",
      severity: "critical",
      explanation:
        "Links starting with javascript: or data: can execute code instead of opening a real website.",
      evidence: trimmed.slice(0, 120),
      scoreDelta: 85,
    });
  }

  const parsed = parseUrlSafely(trimmed);
  if (!parsed) {
    return buildSpecialUrlResult({
      id: "url-malformed",
      title: "Malformed or obscured web address",
      severity: "medium",
      explanation:
        "This link does not follow standard web address formatting, which is common in obfuscated scam links.",
      evidence: trimmed.slice(0, 140),
      scoreDelta: 30,
    });
  }

  const hostname = parsed.hostname.toLowerCase();
  const ctx: UrlCheckContext = {
    trimmed,
    hostname,
    rawAuthority: trimmed.replace(/^[a-z]+:\/\//i, "").split(/[/?#]/)[0] ?? "",
    parsed,
    hasExplicitHttp: /^http:\/\//i.test(trimmed),
    officialBrandMatch: findOfficialBrand(hostname),
  };

  return aggregateUrlHits(ctx);
}

function aggregateUrlHits(ctx: UrlCheckContext): UrlAnalysisFinding {
  const redFlags: RedFlag[] = [];
  let scoreDelta = 0;
  let inferredScamType: ScamType | null = null;
  let impersonatedBrand: ProtectedBrand | null = null;

  for (const check of URL_CHECKERS) {
    const hit = check(ctx);
    if (!hit) continue;
    scoreDelta += hit.score;
    inferredScamType = inferredScamType ?? hit.scamType ?? null;
    impersonatedBrand = impersonatedBrand ?? hit.impersonatedBrand ?? null;
    redFlags.push(hit.flag);
  }

  return {
    normalizedHost: ctx.hostname,
    officialBrandMatch: ctx.officialBrandMatch,
    impersonatedBrand,
    scoreDelta: Math.min(100, scoreDelta),
    inferredScamType,
    redFlags,
  };
}
