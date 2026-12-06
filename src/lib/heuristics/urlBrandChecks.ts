import { PROTECTED_BRANDS, type ProtectedBrand } from "@/config/brands";
import { URL_HEURISTIC_LIMITS } from "@/config/constants";
import { BRAND_COMBO_ACTION_KEYWORDS } from "@/config/heuristicRules";
import { damerauLevenshtein } from "@/lib/heuristics/levenshtein";
import type { UrlCheckContext, UrlCheckHit } from "@/lib/heuristics/urlChecks";

export const MULTI_PART_PUBLIC_SUFFIXES = [
  ".co.in",
  ".gov.in",
  ".org.in",
  ".ac.in",
  ".co.uk",
  ".com.au",
];

function getRegistrableDomain(hostname: string): string {
  const lower = hostname.toLowerCase().replace(/\.$/, "");
  for (const suffix of MULTI_PART_PUBLIC_SUFFIXES) {
    if (!lower.endsWith(suffix)) continue;
    const prefixParts = lower.slice(0, -suffix.length).split(".").filter(Boolean);
    const lastLabel = prefixParts[prefixParts.length - 1];
    return lastLabel ? `${lastLabel}${suffix}` : lower;
  }
  const parts = lower.split(".").filter(Boolean);
  return parts.length <= 2 ? lower : `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
}

function getMainLabel(domain: string): string {
  const registrable = getRegistrableDomain(domain);
  return registrable.split(".")[0] ?? registrable;
}

function normalizeLeetVariants(input: string): string[] {
  const base = input
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/@/g, "a")
    .replace(/5/g, "s")
    .replace(/\$/g, "s")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
  const oneAsL = base.replace(/1/g, "l");
  const oneAsI = base.replace(/1/g, "i");
  return oneAsL === oneAsI ? [oneAsL] : [oneAsL, oneAsI];
}

function extractHostTokens(hostname: string): string[] {
  const labels = hostname.toLowerCase().split(".").filter(Boolean);
  const nonTld = labels.length > 1 ? labels.slice(0, -1) : labels;
  const tokens = new Set<string>();
  for (const label of nonTld) {
    tokens.add(label);
    label
      .split("-")
      .filter(Boolean)
      .forEach((part) => tokens.add(part));
  }
  return Array.from(tokens);
}

function matchesTokenFuzzy(token: string, officialLabel: string): boolean {
  return normalizeLeetVariants(token).some((variant) => {
    const dist = damerauLevenshtein(variant, officialLabel);
    return (
      dist > 0 &&
      dist <= URL_HEURISTIC_LIMITS.MAX_EDIT_DISTANCE_FOR_TYPOSQUAT &&
      Math.abs(variant.length - officialLabel.length) <= 2
    );
  });
}

function matchBrandInTokens(
  tokens: readonly string[],
  hostVariants: readonly string[],
  brand: ProtectedBrand,
): string | null {
  for (const official of brand.officialDomains) {
    const label = getMainLabel(official);
    if (label.length < URL_HEURISTIC_LIMITS.MIN_BRAND_LENGTH_FOR_FUZZY) continue;
    if (hostVariants.some((variant) => variant.includes(label))) {
      return `Contains "${label}" (or lookalike) in an unofficial domain.`;
    }
    const fuzzyToken = tokens.find((token) => matchesTokenFuzzy(token, label));
    if (fuzzyToken) {
      return `Token "${fuzzyToken}" closely mimics official "${official}".`;
    }
  }
  const alias = brand.aliases.find((item) => {
    const compact = item.replace(/\s+/g, "");
    return compact.length >= 3 && hostVariants.some((variant) => variant.includes(compact));
  });
  return alias ? `Uses brand keyword "${alias}" on an unofficial domain.` : null;
}

/**
 * Checks whether a hostname matches one of the configured official brand domains.
 */
export function findOfficialBrand(hostname: string): ProtectedBrand | null {
  const lower = hostname.toLowerCase();
  return (
    PROTECTED_BRANDS.find((brand) =>
      brand.officialDomains.some((domain) => lower === domain || lower.endsWith(`.${domain}`)),
    ) ?? null
  );
}

/**
 * Flags typosquatting, leetspeak brand impersonation, and brand-in-subdomain tricks.
 */
export function checkBrandLookalike(ctx: UrlCheckContext): UrlCheckHit | null {
  if (ctx.officialBrandMatch) return null;
  const tokens = extractHostTokens(ctx.hostname);
  const hostVariants = normalizeLeetVariants(ctx.hostname);
  const hasActionCombo = tokens.some((tok) => BRAND_COMBO_ACTION_KEYWORDS.includes(tok));

  for (const brand of PROTECTED_BRANDS) {
    const reason = matchBrandInTokens(tokens, hostVariants, brand);
    if (!reason) continue;
    return {
      score: hasActionCombo ? 72 : 55,
      scamType: "phishing",
      impersonatedBrand: brand,
      flag: {
        id: "url-brand-lookalike",
        title: `Possible ${brand.name} lookalike domain`,
        severity: "critical",
        explanation: `${reason} Always verify using the official app instead of clicking.`,
        evidence: ctx.hostname,
        source: "rules",
      },
    };
  }
  return null;
}
