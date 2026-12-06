import { z } from "zod";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BASE64_LENGTH,
  MAX_TEXT_LENGTH,
  MAX_URL_LENGTH,
} from "@/config/constants";

export type AnalysisMode = "text" | "url" | "image";

const OutputLanguageSchema = z.enum(["en", "ta", "hi"]);
export type OutputLanguage = z.infer<typeof OutputLanguageSchema>;

const VerdictSchema = z.enum(["Safe", "Suspicious", "Likely Scam", "Dangerous"]);
export type Verdict = z.infer<typeof VerdictSchema>;

const ScamTypeSchema = z.enum([
  "phishing",
  "fake_job_offer",
  "lottery_prize",
  "kyc_bank_impersonation",
  "upi_payment_fraud",
  "tech_support",
  "investment_crypto",
  "romance_social_engineering",
  "delivery_parcel",
  "other",
]);
export type ScamType = z.infer<typeof ScamTypeSchema>;

const SeveritySchema = z.enum(["low", "medium", "high", "critical"]);
export type Severity = z.infer<typeof SeveritySchema>;

const ConfidenceLevelSchema = z.enum(["low", "medium", "high"]);
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelSchema>;

const AnalysisSourceSchema = z.enum(["ai_plus_rules", "rules_only"]);
export type AnalysisSource = z.infer<typeof AnalysisSourceSchema>;

const RedFlagSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(120),
  severity: SeveritySchema,
  explanation: z.string().min(1).max(500),
  evidence: z.string().max(400),
  source: z.enum(["rules", "ai", "both"]),
});
export type RedFlag = z.infer<typeof RedFlagSchema>;

const TextAnalysisRequestSchema = z.object({
  mode: z.literal("text"),
  text: z
    .string()
    .trim()
    .min(1, "Please paste a message or email to analyze.")
    .max(
      MAX_TEXT_LENGTH,
      `Message must be ${MAX_TEXT_LENGTH.toLocaleString()} characters or fewer.`,
    ),
  language: OutputLanguageSchema.default("en"),
});

const UrlAnalysisRequestSchema = z.object({
  mode: z.literal("url"),
  url: z
    .string()
    .trim()
    .min(1, "Please enter a link or website URL to analyze.")
    .max(MAX_URL_LENGTH, `URL must be ${MAX_URL_LENGTH.toLocaleString()} characters or fewer.`),
  language: OutputLanguageSchema.default("en"),
});

const ImageAnalysisRequestSchema = z.object({
  mode: z.literal("image"),
  imageBase64: z
    .string()
    .trim()
    .min(1, "Please upload a screenshot to analyze.")
    .max(MAX_IMAGE_BASE64_LENGTH, "Image exceeds the 4 MB maximum file size."),
  imageMimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  contextText: z
    .string()
    .trim()
    .max(
      MAX_TEXT_LENGTH,
      `Optional note must be ${MAX_TEXT_LENGTH.toLocaleString()} characters or fewer.`,
    )
    .optional(),
  language: OutputLanguageSchema.default("en"),
});

export const AnalysisRequestSchema = z.discriminatedUnion("mode", [
  TextAnalysisRequestSchema,
  UrlAnalysisRequestSchema,
  ImageAnalysisRequestSchema,
]);
export type AnalysisRequest = z.infer<typeof AnalysisRequestSchema>;

const GeminiRedFlagSchema = z.object({
  title: z.string().min(1).max(120),
  severity: SeveritySchema,
  explanation: z.string().min(1).max(500),
  evidence: z.string().max(400),
});

export const GeminiAnalysisOutputSchema = z.object({
  riskScore: z.number().int().min(0).max(100),
  verdict: VerdictSchema,
  scamType: ScamTypeSchema,
  summary: z.string().min(1).max(600),
  redFlags: z.array(GeminiRedFlagSchema).max(10),
  whatToDoNow: z.array(z.string().min(1).max(300)).min(1).max(6),
  whatNotToDo: z.array(z.string().min(1).max(300)).min(1).max(6),
  ifAlreadyActed: z.array(z.string().min(1).max(300)).min(1).max(6),
  confidence: ConfidenceLevelSchema,
  extractedText: z.string().max(2000).optional(),
});
export type GeminiAnalysisOutput = z.infer<typeof GeminiAnalysisOutputSchema>;

export const AnalysisResultSchema = z.object({
  riskScore: z.number().int().min(0).max(100),
  verdict: VerdictSchema,
  scamType: ScamTypeSchema,
  summary: z.string().min(1),
  redFlags: z.array(RedFlagSchema),
  whatToDoNow: z.array(z.string()),
  whatNotToDo: z.array(z.string()),
  ifAlreadyActed: z.array(z.string()),
  confidence: ConfidenceLevelSchema,
  source: AnalysisSourceSchema,
  language: OutputLanguageSchema,
  disclaimer: z.string(),
  extractedText: z.string().optional(),
  fallbackReason: z.string().optional(),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

export type AnalysisUiState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: AnalysisResult; analyzedInput: string }
  | { status: "error"; message: string };

export const SCAM_TYPE_LABELS: Record<ScamType, string> = {
  phishing: "Phishing / Credential Theft",
  fake_job_offer: "Fake Job / Task Offer",
  lottery_prize: "Lottery / Fake Prize",
  kyc_bank_impersonation: "KYC / Bank Impersonation",
  upi_payment_fraud: "UPI / Payment Fraud",
  tech_support: "Tech Support / Digital Arrest",
  investment_crypto: "Investment / Crypto Scam",
  romance_social_engineering: "Social Engineering / Romance",
  delivery_parcel: "Delivery / Parcel Scam",
  other: "General / No Specific Scam Category",
};
