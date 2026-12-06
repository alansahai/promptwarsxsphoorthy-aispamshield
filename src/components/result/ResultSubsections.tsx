import React from "react";
import { CollapsibleSection } from "@/components/CollapsibleSection";
import { CopyIcon, SeverityIcon } from "@/components/Icons";
import { INDIA_REPORTING_RESOURCES } from "@/config/resources";
import {
  SCAM_TYPE_LABELS,
  type AnalysisResult,
  type AnalysisSource,
  type RedFlag,
  type Severity,
} from "@/lib/schemas/analysis";

const SEVERITY_BADGE_CLASSES: Record<Severity, string> = {
  critical: "border-danger-border bg-danger-soft text-danger-text",
  high: "border-high-border bg-high-soft text-high-text",
  medium: "border-warn-border bg-warn-soft text-warn-text",
  low: "border-border-strong bg-surface-muted text-text-secondary",
};

/**
 * Displays whether the analysis combined Gemini AI with deterministic rules or fell back to rules only.
 */
function SourceBadge({ source }: { source: AnalysisSource }): React.JSX.Element {
  const label = source === "ai_plus_rules" ? "AI + rules" : "Rules only (AI unavailable)";
  return (
    <span className="inline-flex items-center rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 font-semibold text-text-primary">
      {label}
    </span>
  );
}

/**
 * Header strip for ResultCard with heading, metadata pills, and Copy Summary button.
 */
export function VerdictHeader({
  result,
  copied,
  onCopy,
}: {
  result: AnalysisResult;
  copied: boolean;
  onCopy: () => void;
}): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
      <div>
        <h2
          id="analysis-result-heading"
          tabIndex={-1}
          className="text-xl font-bold text-text-primary focus:outline-none"
        >
          Safety Check Result
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <SourceBadge source={result.source} />
          <span className="inline-flex items-center rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 font-medium text-text-secondary">
            Category: {SCAM_TYPE_LABELS[result.scamType]}
          </span>
          <span className="inline-flex items-center rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 font-medium text-text-secondary capitalize">
            Confidence: {result.confidence}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onCopy}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border-strong bg-surface-muted px-3.5 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-subtle focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <CopyIcon className="h-4 w-4 shrink-0" />
        <span>{copied ? "Copied summary!" : "Copy summary"}</span>
      </button>
    </div>
  );
}

function RedFlagItem({ flag }: { flag: RedFlag }): React.JSX.Element {
  return (
    <li className="rounded-xl border border-border-subtle bg-surface-muted p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold uppercase ${SEVERITY_BADGE_CLASSES[flag.severity]}`}
        >
          <SeverityIcon severity={flag.severity} className="h-3.5 w-3.5" />
          <span>{flag.severity}</span>
        </span>
        <span className="text-sm font-bold text-text-primary">{flag.title}</span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{flag.explanation}</p>
      {flag.evidence ? (
        <p className="mt-2 text-xs text-text-secondary">
          <span className="font-semibold text-text-primary">Quoted evidence: </span>
          <code className="rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-danger-text">
            {flag.evidence}
          </code>
        </p>
      ) : null}
    </li>
  );
}

/**
 * Renders the list of detected red flags with severity badges and quoted evidence.
 */
export function RedFlagList({ redFlags }: { redFlags: readonly RedFlag[] }): React.JSX.Element {
  return (
    <section aria-labelledby="why-risky-heading" className="space-y-3">
      <h3 id="why-risky-heading" className="text-base font-bold text-text-primary">
        Why this looks risky
      </h3>
      {redFlags.length === 0 ? (
        <p className="rounded-xl border border-safe-border bg-safe-soft p-3.5 text-sm text-safe-text">
          No specific scam red flags matched in this content. Always verify unexpected requests
          using an official app or trusted phone number.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {redFlags.map((flag) => (
            <RedFlagItem key={flag.id} flag={flag} />
          ))}
        </ul>
      )}
    </section>
  );
}

function StepList({
  items,
  ordered,
}: {
  items: readonly string[];
  ordered: boolean;
}): React.JSX.Element {
  if (ordered) {
    return (
      <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-text-primary">
        {items.map((step, idx) => (
          <li key={idx}>{step}</li>
        ))}
      </ol>
    );
  }
  return (
    <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-primary">
      {items.map((step, idx) => (
        <li key={idx}>{step}</li>
      ))}
    </ul>
  );
}

/**
 * Renders collapsible action plans for immediate response and recovery.
 */
export function ActionLists({
  result,
  isHighRisk,
}: {
  result: AnalysisResult;
  isHighRisk: boolean;
}): React.JSX.Element {
  return (
    <>
      <CollapsibleSection
        title="What to do now"
        defaultOpen={true}
        badgeText={`${result.whatToDoNow.length} steps`}
      >
        <StepList items={result.whatToDoNow} ordered />
      </CollapsibleSection>
      <CollapsibleSection title="What NOT to do" defaultOpen={true}>
        <StepList items={result.whatNotToDo} ordered={false} />
      </CollapsibleSection>
      <CollapsibleSection
        title="If you already clicked or paid"
        defaultOpen={isHighRisk}
        badgeText="Recovery"
      >
        <StepList items={result.ifAlreadyActed} ordered />
      </CollapsibleSection>
    </>
  );
}

/**
 * Renders India-specific cyber fraud reporting portals and helplines from config.
 */
export function ResourceLinks({ defaultOpen }: { defaultOpen: boolean }): React.JSX.Element {
  return (
    <CollapsibleSection
      title="Report Fraud in India (Official Resources)"
      defaultOpen={defaultOpen}
      badgeText="Helpline 1930"
    >
      <ul className="space-y-3">
        {INDIA_REPORTING_RESOURCES.map((resource) => (
          <li
            key={resource.id}
            className="rounded-lg border border-border-subtle bg-surface-muted p-3"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-bold text-text-primary">{resource.actionLabel}</span>
              {resource.url ? (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-brand-accent underline hover:opacity-80 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  {resource.contact}
                </a>
              ) : (
                <span className="text-xs font-semibold text-brand-accent">{resource.contact}</span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              {resource.description}
            </p>
          </li>
        ))}
      </ul>
    </CollapsibleSection>
  );
}
