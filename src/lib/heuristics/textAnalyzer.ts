import { PROTECTED_BRANDS, type ProtectedBrand } from "@/config/brands";
import {
  PAIRED_SIGNAL_RULES,
  type PairedSignalRule,
  REGEX_TEXT_RULES,
} from "@/config/heuristicRules";
import type { RedFlag, ScamType } from "@/lib/schemas/analysis";
import { analyzeUrlString, extractUrlsFromText } from "@/lib/heuristics/urlAnalyzer";

export interface TextAnalysisResult {
  score: number;
  inferredScamType: ScamType;
  redFlags: RedFlag[];
  extractedUrls: string[];
}

interface RuleAccumulator {
  score: number;
  scamType: ScamType;
  redFlags: RedFlag[];
}

function findMatchedTerm(text: string, terms: readonly string[]): string | null {
  for (const term of terms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    const match = new RegExp(`\\b${escaped}\\b`, "i").exec(text);
    if (match) return match[0];
  }
  return null;
}

function evaluatePairedRule(text: string, rule: PairedSignalRule): string | null {
  if (rule.negationPattern?.test(text)) return null;
  const primary = findMatchedTerm(text, rule.primaryTerms);
  if (!primary) return null;
  const secondary = findMatchedTerm(text, rule.secondaryTerms);
  return secondary ? `${primary} ... ${secondary}` : null;
}

function detectClaimedBrands(text: string): ProtectedBrand[] {
  const lower = text.toLowerCase();
  return PROTECTED_BRANDS.filter((brand) =>
    brand.aliases.some((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`\\b${escaped}\\b`, "i").test(lower);
    }),
  );
}

function addFinding(acc: RuleAccumulator, delta: number, scamType: ScamType, flag: RedFlag): void {
  acc.score += delta;
  if (acc.scamType === "other" && scamType !== "other") {
    acc.scamType = scamType;
  }
  const duplicate = acc.redFlags.some(
    (existing) => existing.id === flag.id && existing.evidence === flag.evidence,
  );
  if (!duplicate) {
    acc.redFlags.push(flag);
  }
}

function evaluateRegexRules(text: string, acc: RuleAccumulator): void {
  for (const rule of REGEX_TEXT_RULES) {
    if (rule.suppressIfMatches?.test(text)) continue;
    const match = rule.pattern.exec(text);
    if (!match) continue;
    addFinding(acc, rule.score, rule.scamType, {
      id: rule.id,
      title: rule.title,
      severity: rule.severity,
      explanation: rule.explanation,
      evidence: match[0].trim(),
      source: "rules",
    });
  }
}

function evaluatePairedRules(text: string, acc: RuleAccumulator): void {
  for (const rule of PAIRED_SIGNAL_RULES) {
    const evidence = evaluatePairedRule(text, rule);
    if (!evidence) continue;
    addFinding(acc, rule.score, rule.scamType, {
      id: rule.id,
      title: rule.title,
      severity: rule.severity,
      explanation: rule.explanation,
      evidence,
      source: "rules",
    });
  }
}

function hostBelongsToAnyBrand(host: string, brands: readonly ProtectedBrand[]): boolean {
  return brands.some((brand) =>
    brand.officialDomains.some((domain) => host === domain || host.endsWith(`.${domain}`)),
  );
}

function evaluateEmbeddedUrls(
  urls: readonly string[],
  claimedBrands: readonly ProtectedBrand[],
  acc: RuleAccumulator,
): void {
  for (const url of urls) {
    const finding = analyzeUrlString(url);
    acc.score += finding.scoreDelta;
    if (acc.scamType === "other" && finding.inferredScamType) {
      acc.scamType = finding.inferredScamType;
    }
    finding.redFlags.forEach((flag) => addFinding(acc, 0, acc.scamType, flag));

    const host = finding.normalizedHost;
    if (host && claimedBrands.length > 0 && !hostBelongsToAnyBrand(host, claimedBrands)) {
      const names = claimedBrands.map((b) => b.name).join(" / ");
      addFinding(acc, 38, "phishing", {
        id: "text-brand-link-mismatch",
        title: "Claimed sender does not match link domain",
        severity: "critical",
        explanation: `The message mentions ${names}, but the link points to "${host}", which is not an official domain for that organization.`,
        evidence: url,
        source: "rules",
      });
    }
  }
}

/**
 * Runs deterministic scam-pattern checks on message/email text and any embedded URLs.
 */
export function analyzeMessageText(rawText: string): TextAnalysisResult {
  const text = rawText.trim();
  const acc: RuleAccumulator = { score: 0, scamType: "other", redFlags: [] };

  evaluateRegexRules(text, acc);
  evaluatePairedRules(text, acc);

  const extractedUrls = extractUrlsFromText(text);
  const claimedBrands = detectClaimedBrands(text);
  evaluateEmbeddedUrls(extractedUrls, claimedBrands, acc);

  return {
    score: Math.min(100, Math.round(acc.score)),
    inferredScamType: acc.scamType,
    redFlags: acc.redFlags,
    extractedUrls,
  };
}
