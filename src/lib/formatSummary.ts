import { INDIA_REPORTING_RESOURCES } from "@/config/resources";
import { SCAM_TYPE_LABELS, type AnalysisResult } from "@/lib/schemas/analysis";

function formatNumberedSection(title: string, items: readonly string[]): string[] {
  return ["", title, ...items.map((item, idx) => `${idx + 1}. ${item}`)];
}

function formatFlagLine(flag: AnalysisResult["redFlags"][number], idx: number): string {
  const evidenceNote = flag.evidence ? ` [Evidence: "${flag.evidence}"]` : "";
  return `${idx + 1}. [${flag.severity.toUpperCase()}] ${flag.title}: ${flag.explanation}${evidenceNote}`;
}

/**
 * Formats an AnalysisResult into a clear, plain-text summary suitable for clipboard copying or sharing.
 */
export function formatResultSummary(result: AnalysisResult): string {
  const sourceLabel =
    result.source === "ai_plus_rules" ? "AI + rules" : "Rules only (AI unavailable)";

  const headerLines = [
    "AI Scam Shield — Safety Check Summary",
    `Verdict: ${result.verdict} (Risk Score: ${result.riskScore}/100)`,
    `Category: ${SCAM_TYPE_LABELS[result.scamType]}`,
    `Confidence: ${result.confidence.toUpperCase()} | Source: ${sourceLabel}`,
    "",
    "Summary:",
    result.summary,
  ];

  const flagLines =
    result.redFlags.length > 0
      ? ["", "Why this looks risky:", ...result.redFlags.map(formatFlagLine)]
      : [];

  const resourceLines = [
    "",
    "India Cyber Fraud Reporting Resources:",
    ...INDIA_REPORTING_RESOURCES.map((r) => `- ${r.actionLabel}: ${r.contact}`),
  ];

  return [
    ...headerLines,
    ...flagLines,
    ...formatNumberedSection("What to do now:", result.whatToDoNow),
    "",
    "What NOT to do:",
    ...result.whatNotToDo.map((step) => `- ${step}`),
    ...formatNumberedSection("If you already clicked or paid:", result.ifAlreadyActed),
    ...resourceLines,
    "",
    `Disclaimer: ${result.disclaimer}`,
  ].join("\n");
}
