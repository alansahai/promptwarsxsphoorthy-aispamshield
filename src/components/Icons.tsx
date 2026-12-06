import React from "react";
import type { Severity, Verdict } from "@/lib/schemas/analysis";

interface IconProps {
  className?: string;
}

const VERDICT_SVG_PATHS: Record<Verdict, readonly string[]> = {
  Safe: ["M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Z", "m9 12 2 2 4-4"],
  Suspicious: [
    "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z",
    "M12 9v4",
    "M12 17h.01",
  ],
  "Likely Scam": ["M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86Z", "M12 8v4", "M12 16h.01"],
  Dangerous: ["M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Z", "m15 9-6 6", "m9 9 6 6"],
};

const SEVERITY_SVG_PATHS: Record<Severity, readonly string[]> = {
  critical: VERDICT_SVG_PATHS.Suspicious,
  high: VERDICT_SVG_PATHS.Suspicious,
  medium: ["M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Z", "M12 16v-4", "M12 8h.01"],
  low: ["M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Z", "M12 16v-4", "M12 8h.01"],
};

function SvgPathIcon({
  paths,
  className = "h-5 w-5",
  strokeWidth = 2,
}: {
  paths: readonly string[];
  className?: string;
  strokeWidth?: number;
}): React.JSX.Element {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((d, idx) => (
        <path key={idx} d={d} />
      ))}
    </svg>
  );
}

/**
 * Renders the brand shield logo icon.
 */
export function ShieldLogoIcon({ className = "h-7 w-7" }: IconProps): React.JSX.Element {
  return (
    <SvgPathIcon
      className={className}
      paths={["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z", "m9 12 2 2 4-4"]}
    />
  );
}

/**
 * Renders an accessible icon paired with the scam verdict state.
 */
export function VerdictIcon({
  verdict,
  className = "h-5 w-5",
}: {
  verdict: Verdict;
  className?: string;
}): React.JSX.Element {
  return <SvgPathIcon className={className} strokeWidth={2.2} paths={VERDICT_SVG_PATHS[verdict]} />;
}

/**
 * Renders an accessible icon representing red-flag severity.
 */
export function SeverityIcon({
  severity,
  className = "h-4 w-4",
}: {
  severity: Severity;
  className?: string;
}): React.JSX.Element {
  return (
    <SvgPathIcon className={className} strokeWidth={2.2} paths={SEVERITY_SVG_PATHS[severity]} />
  );
}

/**
 * Renders a sun icon for light-mode toggling.
 */
export function SunIcon({ className = "h-5 w-5" }: IconProps): React.JSX.Element {
  return (
    <SvgPathIcon
      className={className}
      paths={[
        "M12 8a4 4 0 1 0 4 4 4 4 0 0 0-4-4Z",
        "M12 2v2",
        "M12 20v2",
        "m4.93 4.93 1.41 1.41",
        "m17.66 17.66 1.41 1.41",
        "M2 12h2",
        "M20 12h2",
        "m6.34 17.66-1.41 1.41",
        "m19.07 4.93-1.41 1.41",
      ]}
    />
  );
}

/**
 * Renders a moon icon for dark-mode toggling.
 */
export function MoonIcon({ className = "h-5 w-5" }: IconProps): React.JSX.Element {
  return <SvgPathIcon className={className} paths={["M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"]} />;
}

/**
 * Renders a clipboard copy icon.
 */
export function CopyIcon({ className = "h-4 w-4" }: IconProps): React.JSX.Element {
  return (
    <SvgPathIcon
      className={className}
      paths={[
        "M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z",
        "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
      ]}
    />
  );
}

/**
 * Renders a chevron-down icon for disclosure controls.
 */
export function ChevronDownIcon({ className = "h-5 w-5" }: IconProps): React.JSX.Element {
  return <SvgPathIcon className={className} paths={["m6 9 6 6 6-6"]} />;
}
