import React from "react";
import { VerdictIcon } from "@/components/Icons";
import type { Verdict } from "@/lib/schemas/analysis";

export interface VerdictStyle {
  badgeClass: string;
  barClass: string;
  caption: string;
}

export const VERDICT_STYLES: Record<Verdict, VerdictStyle> = {
  Safe: {
    badgeClass: "border-safe-border bg-safe-soft text-safe-text",
    barClass: "bg-safe-accent",
    caption: "Low scam risk detected",
  },
  Suspicious: {
    badgeClass: "border-warn-border bg-warn-soft text-warn-text",
    barClass: "bg-warn-accent",
    caption: "Unusual signals — verify independently",
  },
  "Likely Scam": {
    badgeClass: "border-high-border bg-high-soft text-high-text",
    barClass: "bg-high-accent",
    caption: "Strong scam indicators present",
  },
  Dangerous: {
    badgeClass: "border-danger-border bg-danger-soft text-danger-text",
    barClass: "bg-danger-accent",
    caption: "High danger — do not interact or pay",
  },
};

function ScoreMeterBar({
  score,
  verdict,
  barClass,
}: {
  score: number;
  verdict: Verdict;
  barClass: string;
}): React.JSX.Element {
  return (
    <div className="min-w-[180px] sm:text-right">
      <div className="mb-1 flex items-baseline justify-between gap-2 sm:justify-end">
        <span className="text-xs font-semibold tracking-wide text-text-secondary uppercase">
          Risk Score
        </span>
        <span className="text-2xl font-extrabold tabular-nums text-text-primary">
          {score}
          <span className="text-sm font-semibold text-text-secondary">/100</span>
        </span>
      </div>
      <div
        role="meter"
        aria-label="Scam risk score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        aria-valuetext={`${score} out of 100, ${verdict}`}
        className="h-3 w-full overflow-hidden rounded-full border border-border-subtle bg-surface-muted"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${barClass}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Accessible risk score meter + verdict indicator combining icon, text label, and color.
 */
export function RiskGauge({
  score,
  verdict,
}: {
  score: number;
  verdict: Verdict;
}): React.JSX.Element {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const style = VERDICT_STYLES[verdict];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold ${style.badgeClass}`}
        >
          <VerdictIcon verdict={verdict} className="h-5 w-5 shrink-0" />
          <span>{verdict}</span>
        </span>
        <span className="text-sm text-text-secondary">{style.caption}</span>
      </div>

      <ScoreMeterBar score={clamped} verdict={verdict} barClass={style.barClass} />
    </div>
  );
}
