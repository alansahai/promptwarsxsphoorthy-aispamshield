"use client";

import React from "react";
import { SAMPLE_CASES, type SampleCase } from "@/config/samples";

/**
 * Primary Analyze and Clear action buttons.
 */
export function ActionBar({
  isLoading,
  onClear,
}: {
  isLoading: boolean;
  onClear: () => void;
}): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-brand-accent px-6 py-2.5 text-base font-bold text-brand-accent-text transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        {isLoading ? "Checking safety..." : "Analyze"}
      </button>
      <button
        type="button"
        onClick={onClear}
        className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-border-strong bg-surface-muted px-5 py-2.5 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-subtle focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        Clear
      </button>
    </div>
  );
}

/**
 * Instant sample case buttons (5 scams + 1 legitimate message).
 */
export function SampleButtons({
  disabled,
  onSelect,
}: {
  disabled: boolean;
  onSelect: (sample: SampleCase) => void;
}): React.JSX.Element {
  return (
    <div className="space-y-2 border-t border-border-subtle pt-4">
      <p className="text-xs font-semibold text-text-secondary">
        Try a sample (fictional test cases):
      </p>
      <div className="flex flex-wrap gap-2">
        {SAMPLE_CASES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            disabled={disabled}
            title={sample.shortDescription}
            onClick={() => onSelect(sample)}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-border-subtle bg-surface-muted px-3 py-1.5 text-xs font-semibold text-text-primary transition-colors hover:border-brand-accent hover:bg-surface-subtle disabled:opacity-60 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {sample.label}
          </button>
        ))}
      </div>
    </div>
  );
}
