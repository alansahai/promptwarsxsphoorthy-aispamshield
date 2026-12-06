"use client";

import React, { useId, useState } from "react";
import { ChevronDownIcon } from "@/components/Icons";

interface CollapsibleSectionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  badgeText?: string;
}

/**
 * Accessible disclosure panel wrapping a native `<button>` inside a heading element
 * so assistive technologies preserve proper heading outline.
 */
export function CollapsibleSection({
  title,
  defaultOpen = false,
  children,
  badgeText,
}: CollapsibleSectionProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <section className="rounded-xl border border-border-subtle bg-surface-elevated">
      <h3 className="m-0 text-base font-semibold text-text-primary">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-colors hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <span className="flex flex-wrap items-center gap-2">
            <span>{title}</span>
            {badgeText ? (
              <span className="rounded-md border border-border-subtle bg-surface-muted px-2 py-0.5 text-xs font-medium text-text-secondary">
                {badgeText}
              </span>
            ) : null}
          </span>
          <ChevronDownIcon
            className={`h-5 w-5 shrink-0 text-text-secondary transition-transform duration-200 motion-reduce:transition-none ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      </h3>
      <div id={panelId} hidden={!isOpen} className="border-t border-border-subtle px-4 py-3.5">
        {children}
      </div>
    </section>
  );
}
