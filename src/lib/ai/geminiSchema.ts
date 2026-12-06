import { Type, type Schema } from "@google/genai";

export const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    riskScore: {
      type: Type.INTEGER,
      description: "Calibrated scam risk score from 0 (safe) to 100 (dangerous).",
    },
    verdict: {
      type: Type.STRING,
      enum: ["Safe", "Suspicious", "Likely Scam", "Dangerous"],
    },
    scamType: {
      type: Type.STRING,
      enum: [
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
      ],
    },
    summary: {
      type: Type.STRING,
      description: "Plain-language 1-3 sentence explanation for a non-technical user.",
    },
    redFlags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          severity: {
            type: Type.STRING,
            enum: ["low", "medium", "high", "critical"],
          },
          explanation: { type: Type.STRING },
          evidence: {
            type: Type.STRING,
            description: "Exact verbatim quote or visual observation from the untrusted content.",
          },
        },
        required: ["title", "severity", "explanation", "evidence"],
      },
    },
    whatToDoNow: { type: Type.ARRAY, items: { type: Type.STRING } },
    whatNotToDo: { type: Type.ARRAY, items: { type: Type.STRING } },
    ifAlreadyActed: { type: Type.ARRAY, items: { type: Type.STRING } },
    confidence: { type: Type.STRING, enum: ["low", "medium", "high"] },
    extractedText: {
      type: Type.STRING,
      description: "Optional transcript of key text observed in an uploaded screenshot.",
    },
  },
  required: [
    "riskScore",
    "verdict",
    "scamType",
    "summary",
    "redFlags",
    "whatToDoNow",
    "whatNotToDo",
    "ifAlreadyActed",
    "confidence",
  ],
};
