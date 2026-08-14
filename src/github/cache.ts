/**
 * Disk cache keyed by URL, storing the ETag alongside the body.
 *
 * Two jobs. It makes a re-run inside the window free, and it turns "has this
 * repo's CONTRIBUTING changed since we read it?" into a cheap conditional
 * request — which is how policy drift gets detected in Sprint 3 rather than
 * being taken on trust.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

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
}
