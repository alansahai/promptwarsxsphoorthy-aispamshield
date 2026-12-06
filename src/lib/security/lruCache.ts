import { createHash } from "node:crypto";
import { CACHE_MAX_ENTRIES, CACHE_TTL_MS } from "@/config/constants";

interface CacheEntry<T> {
  value: T;
  expiresAtMs: number;
}

/**
 * Computes a deterministic SHA-256 cache key so raw user inputs are never stored as keys.
 */
export function hashCacheKey(parts: readonly string[]): string {
  const hash = createHash("sha256");
  for (const part of parts) {
    hash.update(part);
    hash.update("\0");
  }
  return hash.digest("hex");
}

/**
 * Bounded in-memory LRU cache with per-entry TTL.
 */
export class LruTtlCache<T> {
  private readonly maxEntries: number;
  private readonly ttlMs: number;
  private readonly store = new Map<string, CacheEntry<T>>();

  constructor(maxEntries: number = CACHE_MAX_ENTRIES, ttlMs: number = CACHE_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  /**
   * Retrieves a non-expired cached entry and promotes it as most-recently used.
   */
  public get(key: string, nowMs: number = Date.now()): T | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }
    if (entry.expiresAtMs <= nowMs) {
      this.store.delete(key);
      return undefined;
    }
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  /**
   * Stores a value with TTL and evicts the least-recently used entry when over capacity.
   */
  public set(key: string, value: T, nowMs: number = Date.now()): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value,
      expiresAtMs: nowMs + this.ttlMs,
    });
  }

  /**
   * Removes all cached entries.
   */
  public clear(): void {
    this.store.clear();
  }
}
