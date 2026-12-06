"use client";

import React, { useEffect, useState } from "react";
import { EvidenceHighlighter } from "@/components/EvidenceHighlighter";
import { RiskGauge, VERDICT_STYLES } from "@/components/RiskGauge";
import {
  ActionLists,
  RedFlagList,
  ResourceLinks,
  VerdictHeader,
} from "@/components/result/ResultSubsections";
import { SUPPORTED_LANGUAGES } from "@/config/constants";
import { formatResultSummary } from "@/lib/formatSummary";
import type { AnalysisResult } from "@/lib/schemas/analysis";

function CheckedContentBlock({
  text,
  isScreenshot,
  redFlags,
}: {
  text: string;
  isScreenshot: boolean;
  redFlags: AnalysisResult["redFlags"];
}): React.JSX.Element | null {
  if (!text.trim()) return null;
  return (
    <section aria-labelledby="evidence-highlight-heading" className="space-y-2">
      <h3 id="evidence-highlight-heading" className="text-base font-bold text-text-primary">
        {isScreenshot ? "Text spotted in screenshot" : "Checked content"}
      </h3>
      <EvidenceHighlighter text={text} redFlags={redFlags} />
    </section>
  );
}

function VerdictSummaryBox({ result }: { result: AnalysisResult }): React.JSX.Element {
  const verdictStyle = VERDICT_STYLES[result.verdict];
  return (
    <div className={`rounded-xl border p-4 ${verdictStyle.badgeClass}`}>
      <p className="text-sm font-medium leading-relaxed sm:text-base">{result.summary}</p>
      {result.fallbackReason ? (
        <p className="mt-2 text-xs opacity-90">Note: {result.fallbackReason}</p>
      ) : null}
    </div>
  );
}

function useCopySummary(result: AnalysisResult): { copied: boolean; copy: () => Promise<void> } {
  const [copied, setCopied] = useState(false);
  const copy = async (): Promise<void> => {
    try {
      if (!navigator.clipboard?.writeText) return;
      await navigator.clipboard.writeText(formatResultSummary(result));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  return { copied, copy };
}

/**
 * Displays the structured scam analysis report with highlighted evidence,
 * plain-language red flags, ordered next steps, and India reporting resources.
 */
export function ResultCard({
  result,
  analyzedInput,
}: {
  result: AnalysisResult;
  analyzedInput: string;
}): React.JSX.Element {
  const { copied, copy } = useCopySummary(result);
  const resultLang = SUPPORTED_LANGUAGES.find((l) => l.code === result.language)?.bcp47 ?? "en";
  const isHighRisk = result.riskScore >= 50;

  useEffect(() => {
    document.getElementById("analysis-result-heading")?.focus({ preventScroll: true });
  }, [result]);

  return (
    <article
      lang={resultLang}
      aria-labelledby="analysis-result-heading"
      className="space-y-6 rounded-2xl border border-border-subtle bg-surface-elevated p-5 shadow-sm sm:p-6"
    >
      <VerdictHeader result={result} copied={copied} onCopy={() => void copy()} />
      <RiskGauge score={result.riskScore} verdict={result.verdict} />
      <VerdictSummaryBox result={result} />
      <CheckedContentBlock
        text={result.extractedText || analyzedInput}
        isScreenshot={Boolean(result.extractedText)}
        redFlags={result.redFlags}
      />
      <RedFlagList redFlags={result.redFlags} />
      <div className="space-y-3">
        <ActionLists result={result} isHighRisk={isHighRisk} />
        <ResourceLinks defaultOpen={isHighRisk} />
      </div>
      <p className="rounded-xl border border-border-subtle bg-surface-muted p-3.5 text-xs leading-relaxed text-text-secondary">
        <strong className="text-text-primary">Honest note: </strong>
        {result.disclaimer}
      </p>
    </article>
  );
}
