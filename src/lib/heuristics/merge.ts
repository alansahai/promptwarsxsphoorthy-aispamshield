import { HONEST_DISCLAIMER, SCORE_WEIGHTS, VERDICT_THRESHOLDS } from "@/config/constants";
import { DEFAULT_GUIDANCE } from "@/config/resources";
import type {
  AnalysisResult,
  ConfidenceLevel,
  GeminiAnalysisOutput,
  OutputLanguage,
  RedFlag,
  Severity,
  Verdict,
} from "@/lib/schemas/analysis";

const SEVERITY_ORDER: Record<Severity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

/**
 * Maps a 0-100 risk score to one of the four calibrated verdict labels.
 */
export function scoreToVerdict(score: number): Verdict {
  if (score <= VERDICT_THRESHOLDS.SAFE_MAX) return "Safe";
  if (score <= VERDICT_THRESHOLDS.SUSPICIOUS_MAX) return "Suspicious";
  if (score <= VERDICT_THRESHOLDS.LIKELY_SCAM_MAX) return "Likely Scam";
  return "Dangerous";
}

function normalizeForMatch(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function findMatchingFlagIndex(
  merged: readonly RedFlag[],
  aiFlag: GeminiAnalysisOutput["redFlags"][number],
): number {
  const normEvidence = normalizeForMatch(aiFlag.evidence);
  const normTitle = normalizeForMatch(aiFlag.title);

  return merged.findIndex((existing) => {
    const existingEv = normalizeForMatch(existing.evidence);
    const hasEvidenceOverlap =
      normEvidence.length > 0 &&
      existingEv.length > 0 &&
      (existingEv.includes(normEvidence) || normEvidence.includes(existingEv));
    return hasEvidenceOverlap || normalizeForMatch(existing.title) === normTitle;
  });
}

function mergeRedFlags(
  ruleFlags: readonly RedFlag[],
  aiFlags: GeminiAnalysisOutput["redFlags"],
): RedFlag[] {
  const merged: RedFlag[] = ruleFlags.map((flag) => ({ ...flag }));

  aiFlags.forEach((aiFlag, index) => {
    const matchIdx = findMatchingFlagIndex(merged, aiFlag);
    const existing = matchIdx >= 0 ? merged[matchIdx] : undefined;

    if (existing) {
      const severity =
        SEVERITY_ORDER[aiFlag.severity] > SEVERITY_ORDER[existing.severity]
          ? aiFlag.severity
          : existing.severity;
      merged[matchIdx] = {
        ...existing,
        source: "both",
        severity,
        explanation: aiFlag.explanation || existing.explanation,
      };
    } else {
      merged.push({ id: `ai-flag-${index + 1}`, ...aiFlag, source: "ai" });
    }
  });

  return merged.sort((a, b) => SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity]);
}

function determineConfidence(
  ruleResult: AnalysisResult,
  aiOutput: GeminiAnalysisOutput | null,
): ConfidenceLevel {
  if (!aiOutput) return ruleResult.redFlags.length >= 2 ? "medium" : "low";
  const diff = Math.abs(ruleResult.riskScore - aiOutput.riskScore);
  if (diff <= 20) return "high";
  return diff <= 40 ? "medium" : "low";
}

function computeCalibratedScore(ruleResult: AnalysisResult, aiScore: number): number {
  let score = Math.round(
    aiScore * SCORE_WEIGHTS.AI_WEIGHT + ruleResult.riskScore * SCORE_WEIGHTS.RULES_WEIGHT,
  );
  const hasCritical = ruleResult.redFlags.some((f) => f.severity === "critical");
  const hasHigh = ruleResult.redFlags.some((f) => f.severity === "high");

  if (hasCritical) score = Math.max(score, SCORE_WEIGHTS.CRITICAL_RULE_FLOOR);
  else if (hasHigh) score = Math.max(score, SCORE_WEIGHTS.HIGH_RULE_FLOOR);
  else if (ruleResult.redFlags.length === 0 && aiScore > score) {
    score = Math.round(aiScore * 0.85);
  }
  return Math.max(0, Math.min(100, score));
}

function nonEmptyOrDefault(items: readonly string[], fallback: readonly string[]): string[] {
  return items.length > 0 ? [...items] : [...fallback];
}

/**
 * Merges deterministic local heuristic results with optional Gemini structured output.
 * Guarantees critical/high deterministic scam signals are never downgraded to Safe by AI.
 */
export function mergeHeuristicAndAiResults(
  ruleResult: AnalysisResult,
  aiOutput: GeminiAnalysisOutput | null,
  language: OutputLanguage,
  fallbackReason?: string,
): AnalysisResult {
  if (!aiOutput) {
    return {
      ...ruleResult,
      source: "rules_only",
      language,
      confidence: determineConfidence(ruleResult, null),
      fallbackReason,
    };
  }

  const riskScore = computeCalibratedScore(ruleResult, aiOutput.riskScore);
  const verdict = scoreToVerdict(riskScore);
  const safeOrRisky =
    verdict === "Safe" ? DEFAULT_GUIDANCE.whatToDoNowSafe : DEFAULT_GUIDANCE.whatToDoNowRisky;

  return {
    riskScore,
    verdict,
    scamType: aiOutput.scamType !== "other" ? aiOutput.scamType : ruleResult.scamType,
    summary: aiOutput.summary,
    redFlags: mergeRedFlags(ruleResult.redFlags, aiOutput.redFlags),
    whatToDoNow: nonEmptyOrDefault(aiOutput.whatToDoNow, safeOrRisky),
    whatNotToDo: nonEmptyOrDefault(aiOutput.whatNotToDo, DEFAULT_GUIDANCE.whatNotToDo),
    ifAlreadyActed: nonEmptyOrDefault(aiOutput.ifAlreadyActed, DEFAULT_GUIDANCE.ifAlreadyActed),
    confidence: determineConfidence(ruleResult, aiOutput),
    source: "ai_plus_rules",
    language,
    extractedText: aiOutput.extractedText,
    disclaimer: HONEST_DISCLAIMER,
  };
}
