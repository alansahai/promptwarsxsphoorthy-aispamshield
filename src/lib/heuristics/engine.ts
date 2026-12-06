import { getLocalizedFallbackStrings } from "@/config/i18n/fallbackTemplates";
import { SCAM_SPECIFIC_FIRST_STEP } from "@/config/resources";
import { analyzeMessageText } from "@/lib/heuristics/textAnalyzer";
import { analyzeUrlString } from "@/lib/heuristics/urlAnalyzer";
import { scoreToVerdict } from "@/lib/heuristics/merge";
import type {
  AnalysisRequest,
  AnalysisResult,
  OutputLanguage,
  RedFlag,
  ScamType,
  Verdict,
} from "@/lib/schemas/analysis";

function buildSummary(
  verdict: Verdict,
  flagCount: number,
  isImageWithoutContext: boolean,
  language: OutputLanguage,
): string {
  const localized = getLocalizedFallbackStrings(language);
  if (isImageWithoutContext && flagCount === 0) {
    return localized.summaries.imageNoContext;
  }
  return localized.summaries[verdict];
}

function buildGuidance(
  scamType: ScamType,
  verdict: Verdict,
  language: OutputLanguage,
): Pick<AnalysisResult, "whatToDoNow" | "whatNotToDo" | "ifAlreadyActed" | "disclaimer"> {
  const localized = getLocalizedFallbackStrings(language);
  if (verdict === "Safe") {
    return {
      whatToDoNow: [...localized.whatToDoNowSafe],
      whatNotToDo: [...localized.whatNotToDo],
      ifAlreadyActed: [...localized.ifAlreadyActed],
      disclaimer: localized.disclaimer,
    };
  }
  const extraStep = language === "en" ? SCAM_SPECIFIC_FIRST_STEP[scamType] : undefined;
  const whatToDoNow = extraStep
    ? [extraStep, ...localized.whatToDoNowRisky]
    : [...localized.whatToDoNowRisky];
  return {
    whatToDoNow,
    whatNotToDo: [...localized.whatNotToDo],
    ifAlreadyActed: [...localized.ifAlreadyActed],
    disclaimer: localized.disclaimer,
  };
}

function evaluateInputs(request: AnalysisRequest): {
  score: number;
  scamType: ScamType;
  redFlags: RedFlag[];
  isImageOnly: boolean;
} {
  if (request.mode === "url") {
    const urlFinding = analyzeUrlString(request.url);
    return {
      score: Math.max(0, Math.min(100, urlFinding.scoreDelta)),
      scamType: urlFinding.inferredScamType ?? "other",
      redFlags: urlFinding.redFlags,
      isImageOnly: false,
    };
  }
  if (request.mode === "image") {
    if (!request.contextText) {
      return { score: 0, scamType: "other", redFlags: [], isImageOnly: true };
    }
    const ctx = analyzeMessageText(request.contextText);
    return {
      score: ctx.score,
      scamType: ctx.inferredScamType,
      redFlags: ctx.redFlags,
      isImageOnly: false,
    };
  }
  const txt = analyzeMessageText(request.text);
  return {
    score: txt.score,
    scamType: txt.inferredScamType,
    redFlags: txt.redFlags,
    isImageOnly: false,
  };
}

/**
 * Executes the deterministic local heuristic engine for text, URL, or screenshot-context inputs.
 * Always runs before any AI call and provides a complete fallback result when AI is unavailable.
 */
export function runLocalHeuristics(request: AnalysisRequest): AnalysisResult {
  const evaluated = evaluateInputs(request);
  const verdict = scoreToVerdict(evaluated.score);
  const guidance = buildGuidance(evaluated.scamType, verdict, request.language);

  return {
    riskScore: evaluated.score,
    verdict,
    scamType: evaluated.scamType,
    summary: buildSummary(
      verdict,
      evaluated.redFlags.length,
      evaluated.isImageOnly,
      request.language,
    ),
    redFlags: evaluated.redFlags,
    ...guidance,
    confidence: evaluated.redFlags.length >= 2 ? "medium" : "low",
    source: "rules_only",
    language: request.language,
  };
}
