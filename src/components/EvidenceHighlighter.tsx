import React from "react";
import type { RedFlag } from "@/lib/schemas/analysis";

interface EvidenceRange {
  start: number;
  end: number;
  title: string;
}

interface EvidenceHighlighterProps {
  text: string;
  redFlags: readonly RedFlag[];
  label?: string;
}

function findFlagOccurrences(lowerText: string, flag: RedFlag): EvidenceRange[] {
  const snippet = flag.evidence.trim();
  if (snippet.length < 3) return [];
  const lowerSnippet = snippet.toLowerCase();
  const matches: EvidenceRange[] = [];

  let cursor = 0;
  while (cursor < lowerText.length) {
    const idx = lowerText.indexOf(lowerSnippet, cursor);
    if (idx === -1) break;
    matches.push({ start: idx, end: idx + snippet.length, title: flag.title });
    cursor = idx + snippet.length;
  }
  return matches;
}

function mergeRanges(rawRanges: EvidenceRange[]): EvidenceRange[] {
  if (rawRanges.length === 0) return [];
  rawRanges.sort((a, b) => a.start - b.start || b.end - a.end);

  const merged: EvidenceRange[] = [];
  for (const current of rawRanges) {
    const last = merged[merged.length - 1];
    if (!last || current.start >= last.end) {
      merged.push({ ...current });
      continue;
    }
    if (current.end > last.end) last.end = current.end;
    if (!last.title.includes(current.title)) last.title = `${last.title}; ${current.title}`;
  }
  return merged;
}

function buildHighlightedNodes(text: string, ranges: readonly EvidenceRange[]): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  ranges.forEach((range, idx) => {
    if (range.start > cursor) {
      nodes.push(
        <React.Fragment key={`p-${idx}`}>{text.slice(cursor, range.start)}</React.Fragment>,
      );
    }
    nodes.push(
      <mark
        key={`m-${idx}`}
        title={range.title}
        className="rounded border-b-2 border-danger-border bg-danger-soft px-1 py-0.5 font-semibold text-danger-text"
      >
        {text.slice(range.start, range.end)}
      </mark>,
    );
    cursor = range.end;
  });

  if (cursor < text.length) {
    nodes.push(<React.Fragment key="p-tail">{text.slice(cursor)}</React.Fragment>);
  }
  return nodes;
}

/**
 * Safely renders original text with matched scam evidence highlighted via React `<mark>` nodes.
 * Never uses dangerouslySetInnerHTML.
 */
export function EvidenceHighlighter({
  text,
  redFlags,
  label = "Analyzed content with highlighted risk evidence",
}: EvidenceHighlighterProps): React.JSX.Element {
  const lowerText = text.toLowerCase();
  const raw = redFlags.flatMap((flag) => findFlagOccurrences(lowerText, flag));
  const ranges = mergeRanges(raw);

  return (
    <div
      aria-label={label}
      className="rounded-lg border border-border-subtle bg-surface-muted p-3.5 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap text-text-primary"
    >
      {ranges.length === 0 ? text : buildHighlightedNodes(text, ranges)}
    </div>
  );
}
