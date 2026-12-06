import React from "react";
import { GOLDEN_SAFETY_RULES, TOP_SCAM_PATTERNS } from "@/config/learn";

function GoldenRulesGrid(): React.JSX.Element {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-bold text-text-primary">5 Golden Safety Rules</h3>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {GOLDEN_SAFETY_RULES.map((rule) => (
          <li
            key={rule.number}
            className="flex flex-col rounded-xl border border-safe-border bg-safe-soft p-4"
          >
            <span className="text-xs font-extrabold tracking-wide text-safe-text uppercase">
              Rule {rule.number}
            </span>
            <span className="mt-1 text-sm font-bold text-text-primary">{rule.title}</span>
            <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">{rule.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ScamPatternsGrid(): React.JSX.Element {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-bold text-text-primary">Top 8 Scam Patterns</h3>
      <ul className="grid gap-3 md:grid-cols-2">
        {TOP_SCAM_PATTERNS.map((pattern) => (
          <li
            key={pattern.id}
            className="rounded-xl border border-border-subtle bg-surface-muted p-4"
          >
            <details open className="group">
              <summary className="min-h-[44px] cursor-pointer list-none text-sm font-bold text-text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
                <span>{pattern.title}</span>
              </summary>
              <div className="mt-2 space-y-2">
                <p className="text-xs leading-relaxed text-text-secondary">{pattern.howItWorks}</p>
                <p className="rounded-md border border-border-subtle bg-surface-elevated px-2.5 py-1.5 text-xs text-text-primary">
                  <strong className="font-semibold">Spot it: </strong>
                  {pattern.tellTaleSign}
                </p>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Server-rendered educational guide explaining the top 8 digital scam patterns
 * and 5 golden safety rules using native HTML `<details>`/`<summary>` with zero client JS.
 */
export function LearnSection(): React.JSX.Element {
  return (
    <section
      id="learn-section"
      aria-labelledby="learn-heading"
      className="space-y-8 rounded-2xl border border-border-subtle bg-surface-elevated p-5 shadow-sm sm:p-8"
    >
      <div>
        <h2 id="learn-heading" className="text-2xl font-bold tracking-tight text-text-primary">
          Learn to Spot Digital Scams
        </h2>
        <p className="mt-1.5 text-sm text-text-secondary">
          A quick, plain-language guide you can share with family members to stay safe online.
        </p>
      </div>
      <GoldenRulesGrid />
      <ScamPatternsGrid />
    </section>
  );
}
