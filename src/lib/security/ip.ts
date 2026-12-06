import { isIP } from "node:net";

function parseValidIp(candidate: string | undefined): string | null {
  if (!candidate) return null;
  const trimmed = candidate.trim();
  return isIP(trimmed) !== 0 ? trimmed : null;
}

/**
 * Extracts the first syntactically valid client IP from standard reverse-proxy headers
 * for rate-limiting without logging or persisting user IPs.
 */
export function extractClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    for (const part of forwardedFor.split(",")) {
      const valid = parseValidIp(part);
      if (valid) return valid;
    }
  }

  const realIp = parseValidIp(headers.get("x-real-ip") ?? undefined);
  return realIp ?? "unknown";
}
