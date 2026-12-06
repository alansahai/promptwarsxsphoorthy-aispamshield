import {
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_MAX_TRACKED_IPS,
  RATE_LIMIT_WINDOW_MS,
} from "@/config/constants";

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  resetAtMs: number;
}

export interface RateLimiterOptions {
  windowMs?: number;
  maxRequests?: number;
  maxTrackedKeys?: number;
}

/**
 * In-memory sliding-window rate limiter keyed by client IP.
 * Suitable for single-instance protection; stateless serverless scales should pair with edge/KV if needed.
 */
export class SlidingWindowRateLimiter {
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly maxTrackedKeys: number;
  private readonly hits = new Map<string, number[]>();

  constructor(options: RateLimiterOptions = {}) {
    this.windowMs = options.windowMs ?? RATE_LIMIT_WINDOW_MS;
    this.maxRequests = options.maxRequests ?? RATE_LIMIT_MAX_REQUESTS;
    this.maxTrackedKeys = options.maxTrackedKeys ?? RATE_LIMIT_MAX_TRACKED_IPS;
  }

  /**
   * Checks whether `key` is permitted at `nowMs` and records the attempt if allowed.
   */
  public consume(key: string, nowMs: number = Date.now()): RateLimitDecision {
    this.pruneExpired(nowMs);

    const windowStart = nowMs - this.windowMs;
    const existing = (this.hits.get(key) ?? []).filter((ts) => ts > windowStart);

    if (existing.length >= this.maxRequests) {
      const oldestInWindow = existing[0] ?? nowMs;
      const resetAtMs = oldestInWindow + this.windowMs;
      const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - nowMs) / 1000));
      this.hits.set(key, existing);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
        resetAtMs,
      };
    }

    existing.push(nowMs);
    this.hits.set(key, existing);

    if (this.hits.size > this.maxTrackedKeys) {
      const firstKey = this.hits.keys().next().value;
      if (firstKey !== undefined) {
        this.hits.delete(firstKey);
      }
    }

    const oldestInWindow = existing[0] ?? nowMs;
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - existing.length),
      retryAfterSeconds: 0,
      resetAtMs: oldestInWindow + this.windowMs,
    };
  }

  /**
   * Clears all tracked rate-limit buckets (primarily for deterministic testing).
   */
  public reset(): void {
    this.hits.clear();
  }

  private pruneExpired(nowMs: number): void {
    const windowStart = nowMs - this.windowMs;
    for (const [key, timestamps] of this.hits.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        this.hits.delete(key);
      } else if (active.length !== timestamps.length) {
        this.hits.set(key, active);
      }
    }
  }
}

export const apiRateLimiter = new SlidingWindowRateLimiter();
