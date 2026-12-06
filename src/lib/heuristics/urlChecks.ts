import type { ProtectedBrand } from "@/config/brands";
import { SUSPICIOUS_TLDS, SUSPICIOUS_URL_KEYWORDS, URL_SHORTENER_DOMAINS } from "@/config/brands";
import { URL_HEURISTIC_LIMITS } from "@/config/constants";
import { MULTI_PART_PUBLIC_SUFFIXES } from "@/lib/heuristics/urlBrandChecks";
import type { RedFlag, ScamType } from "@/lib/schemas/analysis";

export interface UrlCheckContext {
  trimmed: string;
  hostname: string;
  rawAuthority: string;
  parsed: URL;
  hasExplicitHttp: boolean;
  officialBrandMatch: ProtectedBrand | null;
}

export interface UrlCheckHit {
  score: number;
  scamType?: ScamType;
  impersonatedBrand?: ProtectedBrand;
  flag: RedFlag;
}

/**
 * Flags '@' userinfo deception in URLs.
 */
export function checkAtTrick(ctx: UrlCheckContext): UrlCheckHit | null {
  if (!ctx.parsed.username && !ctx.parsed.password && !ctx.rawAuthority.includes("@")) {
    return null;
  }
  return {
    score: 45,
    scamType: "phishing",
    flag: {
      id: "url-at-trick",
      title: "Deceptive '@' symbol in link address",
      severity: "critical",
      explanation:
        "Everything before '@' in a web link is ignored as a fake username—your browser actually opens the domain after '@'.",
      evidence: ctx.rawAuthority.slice(0, 140),
      source: "rules",
    },
  };
}

/**
 * Flags Punycode (xn--) or non-ASCII homograph hostnames.
 */
export function checkHomograph(ctx: UrlCheckContext): UrlCheckHit | null {
  const hasNonAscii = /[^\x20-\x7e]/.test(ctx.rawAuthority);
  if (!ctx.hostname.includes("xn--") && !hasNonAscii) return null;
  return {
    score: 45,
    scamType: "phishing",
    flag: {
      id: "url-homograph",
      title: "Lookalike non-English or Punycode characters",
      severity: "critical",
      explanation:
        "This web address uses Punycode (xn--) or lookalike Unicode characters to mimic familiar letters.",
      evidence: ctx.rawAuthority.slice(0, 140),
      source: "rules",
    },
  };
}

/**
 * Flags raw IPv4, IPv6, or numeric/hex IP hosts.
 */
export function checkIpHost(ctx: UrlCheckContext): UrlCheckHit | null {
  const stripped = ctx.hostname.replace(/^\[|\]$/g, "");
  const isIp =
    /^\d{1,3}(?:\.\d{1,3}){3}$/.test(stripped) ||
    (/^[0-9a-f:]+$/i.test(stripped) && stripped.includes(":")) ||
    /^(?:\d+|0x[0-9a-f]+)$/i.test(stripped);
  if (!isIp) return null;
  return {
    score: 40,
    scamType: "phishing",
    flag: {
      id: "url-ip-host",
      title: "Raw IP address instead of a domain name",
      severity: "high",
      explanation:
        "Legitimate banks and services use official domain names, not raw numeric IP addresses.",
      evidence: ctx.hostname,
      source: "rules",
    },
  };
}

/**
 * Flags URL shorteners that obscure the destination host.
 */
export function checkShortener(ctx: UrlCheckContext): UrlCheckHit | null {
  const matched = URL_SHORTENER_DOMAINS.some(
    (shortener) => ctx.hostname === shortener || ctx.hostname.endsWith(`.${shortener}`),
  );
  if (!matched) return null;
  return {
    score: 24,
    flag: {
      id: "url-shortener",
      title: "Shortened link hides the true destination",
      severity: "medium",
      explanation:
        "URL shorteners conceal where a link actually leads, making it easy to disguise phishing websites.",
      evidence: ctx.hostname,
      source: "rules",
    },
  };
}

/**
 * Flags high-risk top-level domains commonly abused in phishing campaigns.
 */
export function checkSuspiciousTld(ctx: UrlCheckContext): UrlCheckHit | null {
  const matchedTld = SUSPICIOUS_TLDS.find((tld) => ctx.hostname.endsWith(tld));
  if (!matchedTld) return null;
  return {
    score: 25,
    scamType: "phishing",
    flag: {
      id: "url-suspicious-tld",
      title: `High-risk domain ending (${matchedTld})`,
      severity: "high",
      explanation: `Official banks and government portals rarely use low-cost domain extensions like "${matchedTld}".`,
      evidence: ctx.hostname,
      source: "rules",
    },
  };
}

/**
 * Flags deeply nested subdomains used to push the true root domain out of sight.
 */
export function checkSubdomainDepth(ctx: UrlCheckContext): UrlCheckHit | null {
  const suffix = MULTI_PART_PUBLIC_SUFFIXES.find((s) => ctx.hostname.endsWith(s));
  const depth = suffix
    ? Math.max(0, ctx.hostname.slice(0, -suffix.length).split(".").filter(Boolean).length - 1)
    : Math.max(0, ctx.hostname.split(".").filter(Boolean).length - 2);
  if (depth < URL_HEURISTIC_LIMITS.EXCESSIVE_SUBDOMAIN_COUNT) return null;
  return {
    score: 18,
    flag: {
      id: "url-excessive-subdomains",
      title: "Unusually deep subdomain chain",
      severity: "medium",
      explanation:
        "Scammers stack extra subdomains (like bank.secure.verify.example.com) so the real domain on the right goes unnoticed.",
      evidence: ctx.hostname,
      source: "rules",
    },
  };
}

/**
 * Flags explicit unencrypted HTTP URLs.
 */
export function checkNonHttps(ctx: UrlCheckContext): UrlCheckHit | null {
  if (!ctx.hasExplicitHttp) return null;
  return {
    score: 15,
    flag: {
      id: "url-non-https",
      title: "Unencrypted HTTP connection (not HTTPS)",
      severity: "medium",
      explanation:
        "This link uses plain HTTP instead of HTTPS. Never enter passwords, OTPs, or payment details on an unencrypted site.",
      evidence: ctx.trimmed.slice(0, 40),
      source: "rules",
    },
  };
}

/**
 * Flags unusually long or heavily percent-encoded URLs.
 */
export function checkLongOrEncoded(ctx: UrlCheckContext): UrlCheckHit | null {
  const encodedCount = (ctx.trimmed.match(/%[0-9a-f]{2}/gi) ?? []).length;
  const isLong = ctx.trimmed.length > URL_HEURISTIC_LIMITS.LONG_URL_THRESHOLD;
  const isVeryLong = ctx.trimmed.length > URL_HEURISTIC_LIMITS.VERY_LONG_URL_THRESHOLD;
  const highEncoding = encodedCount >= URL_HEURISTIC_LIMITS.HIGH_PERCENT_ENCODING_COUNT;
  if (!isLong && !highEncoding) return null;
  return {
    score: isVeryLong || highEncoding ? 16 : 8,
    flag: {
      id: "url-long-encoded",
      title: "Unusually long or heavily encoded URL",
      severity: isVeryLong ? "medium" : "low",
      explanation:
        "Long links with encoded (%20/%3D) characters are often used to hide tracking parameters or deceive users.",
      evidence: ctx.trimmed.slice(0, 120),
      source: "rules",
    },
  };
}

/**
 * Flags sensitive action words (kyc, verify, login, etc.) in unofficial URL paths.
 */
export function checkSuspiciousPath(ctx: UrlCheckContext): UrlCheckHit | null {
  if (ctx.officialBrandMatch) return null;
  const pathAndQuery = `${ctx.parsed.pathname}${ctx.parsed.search}`.toLowerCase();
  const keyword = SUSPICIOUS_URL_KEYWORDS.find((kw) => pathAndQuery.includes(kw));
  if (!keyword) return null;
  return {
    score: 15,
    scamType: keyword === "kyc" ? "kyc_bank_impersonation" : "phishing",
    flag: {
      id: "url-suspicious-path",
      title: `Sensitive action keyword ("${keyword}") in third-party link`,
      severity: "medium",
      explanation: `The link path references "${keyword}" on a domain not matched to an official provider.`,
      evidence: `${ctx.hostname}${ctx.parsed.pathname}`.slice(0, 140),
      source: "rules",
    },
  };
}
