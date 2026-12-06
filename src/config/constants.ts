/**
 * Centralized application limits, thresholds, and operational constants.
 * Avoids magic numbers across validation, heuristics, security, and AI modules.
 */

export const MAX_TEXT_LENGTH = 5_000;
export const MAX_URL_LENGTH = 2_048;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
export const MAX_IMAGE_BASE64_LENGTH = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 64;
export const MAX_REQUEST_BODY_BYTES = 6 * 1024 * 1024; // 6 MB JSON envelope limit

export const ALLOWED_IMAGE_MIME_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX_REQUESTS = 15;
export const RATE_LIMIT_MAX_TRACKED_IPS = 5_000;

export const AI_TIMEOUT_MS = 20_000;
export const AI_MAX_RETRIES = 1;
export const AI_MAX_TEXT_FOR_PROMPT = 3_500;

export const CACHE_TTL_MS = 300_000; // 5 minutes
export const CACHE_MAX_ENTRIES = 100;

/**
 * Default Gemini model used when GEMINI_MODEL is unset.
 * Uses thinkingBudget: 0 for low-latency serverless responses; override via GEMINI_MODEL env var.
 */
export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

/**
 * Secondary Gemini model used if the primary model fails, configurable via GEMINI_FALLBACK_MODEL.
 */
export const DEFAULT_GEMINI_FALLBACK_MODEL = "gemini-3.8-flash";

export const VERDICT_THRESHOLDS = {
  SAFE_MAX: 24,
  SUSPICIOUS_MAX: 49,
  LIKELY_SCAM_MAX: 74,
} as const;

export const URL_HEURISTIC_LIMITS = {
  EXCESSIVE_SUBDOMAIN_COUNT: 3,
  LONG_URL_THRESHOLD: 100,
  VERY_LONG_URL_THRESHOLD: 180,
  HIGH_PERCENT_ENCODING_COUNT: 4,
  MAX_EDIT_DISTANCE_FOR_TYPOSQUAT: 2,
  MIN_BRAND_LENGTH_FOR_FUZZY: 4,
} as const;

export const SCORE_WEIGHTS = {
  AI_WEIGHT: 0.6,
  RULES_WEIGHT: 0.4,
  CRITICAL_RULE_FLOOR: 75,
  HIGH_RULE_FLOOR: 55,
} as const;

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", nativeLabel: "English", bcp47: "en" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்", bcp47: "ta" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", bcp47: "hi" },
] as const;

export const HONEST_DISCLAIMER =
  "This analysis is automated guidance based on scam patterns and AI assessment—not a guarantee of safety. Never share OTPs, PINs, or passwords, and always verify independently using official apps or numbers.";
