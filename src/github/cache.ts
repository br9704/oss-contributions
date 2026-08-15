/**
 * Disk cache keyed by URL, storing the ETag alongside the body.
 *
 * Two jobs. It makes a re-run inside the window free, and it turns "has this
 * repo's CONTRIBUTING changed since we read it?" into a cheap conditional
 * request — which is how policy drift gets detected in Sprint 3 rather than
 * being taken on trust.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Cache entries older than this are dropped on the next scan. The cache is
 * keyed by URL and an issue list URL is re-fetched every run, so anything this
 * old belongs to a repo or a page that no longer exists — it will never be read
 * again, and the weekly job would otherwise grow `.cache/` forever.
 */
export const CACHE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export interface CacheEntry {
  readonly url: string;
  readonly etag: string | undefined;
  readonly body: string;
  /** epoch ms */
  readonly fetchedAt: number;
  readonly status: number;
  /** `rel="next"` from the Link header, so a cached page still knows its successor. */
  readonly nextUrl?: string | undefined;
}

export class DiskCache {
  readonly #dir: string;

  constructor(dir: string) {
    this.#dir = dir;
    mkdirSync(dir, { recursive: true });
  }

  #path(url: string): string {
    const key = createHash("sha256").update(url).digest("hex").slice(0, 32);
    return resolve(this.#dir, `${key}.json`);
  }

  get(url: string): CacheEntry | undefined {
    try {
      const raw = readFileSync(this.#path(url), "utf8");
      const parsed = JSON.parse(raw) as CacheEntry;
      return parsed.url === url ? parsed : undefined;
    } catch {
      // A missing or corrupt cache entry is a cache miss, never an error — the
      // cache must not be able to break a scan.
      return undefined;
    }
  }

  set(entry: CacheEntry): void {
    try {
      writeFileSync(this.#path(entry.url), JSON.stringify(entry), "utf8");
    } catch {
      // Failing to cache is not failing.
    }
  }

  /** True when a cached entry is younger than `maxAgeMs`. */
  isFresh(entry: CacheEntry | undefined, maxAgeMs: number, now: number): entry is CacheEntry {
    return entry !== undefined && now - entry.fetchedAt < maxAgeMs;
  }

  /**
   * Drops entries older than `maxAgeMs` and returns how many were removed.
   *
   * Same rule as the rest of this class: failing to prune is not failing. An
   * entry that cannot be read is unreadable to `get` too, so it is dropped
   * rather than kept forever.
   */
  prune(maxAgeMs: number = CACHE_MAX_AGE_MS, now: number = Date.now()): number {
    let names: string[];
    try {
      names = readdirSync(this.#dir);
    } catch {
      return 0;
    }

    let removed = 0;
    for (const name of names) {
      if (!name.endsWith(".json")) continue;
      const path = resolve(this.#dir, name);
      let stale: boolean;
      try {
        const entry = JSON.parse(readFileSync(path, "utf8")) as CacheEntry;
        stale = !(typeof entry.fetchedAt === "number") || now - entry.fetchedAt >= maxAgeMs;
      } catch {
        stale = true;
      }
      if (!stale) continue;
      try {
        unlinkSync(path);
        removed += 1;
      } catch {
        // Keep it. Not an error.
      }
    }
    return removed;
  }
}
