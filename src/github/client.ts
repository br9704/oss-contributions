/**
 * The GitHub read client.
 *
 * Everything goes through `guardedFetch`, so no request can be anything but a
 * GET, and through the `Governor`, so no burst can be assembled by accident.
 *
 * Path priority, in order, decided by what the API actually tolerates rather
 * than by what is convenient:
 *   1. core REST     — 5000/hr, the primary path for everything
 *   2. issues.atom   — no auth at all, the fallback when there is no token
 *   3. search        — a throttled supplement, never load-bearing
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { assertReadOnlyGhArgs, guardedFetch } from "../guard.ts";
import { DiskCache } from "./cache.ts";
import { detectThrottle, Governor, type Lane } from "./governor.ts";

const execFileAsync = promisify(execFile);

const API = "https://api.github.com";
const UA = "ossq (read-only contribution triage; github.com/br9704)";

export interface ClientOptions {
  readonly token?: string | undefined;
  readonly cache?: DiskCache | undefined;
  readonly governor?: Governor | undefined;
  /** Serve from cache without a network call when the entry is younger than this. */
  readonly cacheMaxAgeMs?: number;
  readonly now?: () => number;
}

export interface GetResult<T> {
  readonly data: T;
  readonly status: number;
  readonly fromCache: boolean;
  readonly etag: string | undefined;
  /** The `rel="next"` URL from the Link header, when the response is paginated. */
  readonly nextUrl: string | undefined;
}

/** Parses `<url>; rel="next"` out of an RFC 5988 Link header. */
export function parseNextLink(link: string | null): string | undefined {
  if (link === null) return undefined;
  for (const part of link.split(",")) {
    const match = /<([^>]+)>\s*;\s*rel="next"/.exec(part.trim());
    if (match?.[1] !== undefined) return match[1];
  }
  return undefined;
}

/**
 * Reads the existing `gh` token from the keyring. Never stored on disk by us,
 * never passed anywhere that could write — the guard sees to the second part.
 */
export async function ghToken(): Promise<string | undefined> {
  const args = ["auth", "token"];
  assertReadOnlyGhArgs(args);
  try {
    const { stdout } = await execFileAsync("gh", args);
    const token = stdout.trim();
    return token.length > 0 ? token : undefined;
  } catch {
    // No gh, not logged in, or no keyring access: fall back to the atom path.
    return undefined;
  }
}

export class GitHubClient {
  readonly #token: string | undefined;
  readonly #cache: DiskCache | undefined;
  readonly #governor: Governor;
  readonly #cacheMaxAgeMs: number;
  readonly #now: () => number;

  constructor(opts: ClientOptions = {}) {
    this.#token = opts.token;
    this.#cache = opts.cache;
    this.#governor = opts.governor ?? new Governor();
    this.#cacheMaxAgeMs = opts.cacheMaxAgeMs ?? 6 * 60 * 60 * 1000;
    this.#now = opts.now ?? (() => Date.now());
  }

  get governor(): Governor {
    return this.#governor;
  }

  get authenticated(): boolean {
    return this.#token !== undefined;
  }

  #headers(etag: string | undefined): Record<string, string> {
    const headers: Record<string, string> = {
      accept: "application/vnd.github+json",
      "user-agent": UA,
      "x-github-api-version": "2022-11-28",
    };
    if (this.#token !== undefined) headers["authorization"] = `Bearer ${this.#token}`;
    if (etag !== undefined) headers["if-none-match"] = etag;
    return headers;
  }

  /**
   * A governed, cached, conditional GET.
   *
   * 304 is the good case: the body comes from cache and GitHub tells us nothing
   * changed, which is also how policy-drift detection works.
   */
  async get<T>(path: string, lane: Lane = "core", opts: { noCache?: boolean } = {}): Promise<GetResult<T>> {
    const url = path.startsWith("https://") ? path : `${API}/${path.replace(/^\//, "")}`;
    const cached = opts.noCache === true ? undefined : this.#cache?.get(url);

    if (this.#cache !== undefined && this.#cache.isFresh(cached, this.#cacheMaxAgeMs, this.#now())) {
      return {
        data: JSON.parse(cached.body) as T,
        status: cached.status,
        fromCache: true,
        etag: cached.etag,
        nextUrl: cached.nextUrl,
      };
    }

    const result = await this.#governor.run(lane, async () => {
      const response = await guardedFetch(url, { headers: this.#headers(cached?.etag) });
      const body = await response.text();
      this.#governor.observe(lane, response.headers);

      const throttled = detectThrottle(response.status, response.headers, body);
      if (throttled !== undefined) return { value: undefined as unknown as GetResult<T>, throttled };

      if (response.status === 304 && cached !== undefined) {
        // Unchanged. Refresh the timestamp so the next run can trust the cache.
        this.#cache?.set({ ...cached, fetchedAt: this.#now() });
        return {
          value: {
            data: JSON.parse(cached.body) as T,
            status: 304,
            fromCache: true,
            etag: cached.etag,
            nextUrl: cached.nextUrl,
          } satisfies GetResult<T>,
        };
      }

      if (!response.ok) {
        throw new GitHubError(response.status, url, body.slice(0, 400));
      }

      const etag = response.headers.get("etag") ?? undefined;
      const nextUrl = parseNextLink(response.headers.get("link"));
      this.#cache?.set({ url, etag, body, fetchedAt: this.#now(), status: response.status, nextUrl });

      return {
        value: {
          data: JSON.parse(body) as T,
          status: response.status,
          fromCache: false,
          etag,
          nextUrl,
        } satisfies GetResult<T>,
      };
    });

    return result;
  }

  /**
   * Follows `rel="next"` pagination, capped so a bad query cannot run away with
   * the rate budget. The cap is a real limit, not a formality — if it is hit,
   * the caller is told rather than silently handed a truncated list.
   */
  async getAll<T>(path: string, opts: { maxPages?: number; lane?: Lane } = {}): Promise<{
    items: T[];
    truncated: boolean;
    pages: number;
  }> {
    const maxPages = opts.maxPages ?? 5;
    const lane = opts.lane ?? "core";
    const items: T[] = [];
    let next: string | undefined = path;
    let pages = 0;

    while (next !== undefined && pages < maxPages) {
      const result: GetResult<T[]> = await this.get<T[]>(next, lane);
      items.push(...result.data);
      next = result.nextUrl;
      pages += 1;
    }

    return { items, truncated: next !== undefined, pages };
  }
}

export class GitHubError extends Error {
  readonly status: number;
  readonly url: string;

  constructor(status: number, url: string, detail: string) {
    super(`GitHub ${status} for ${url}: ${detail}`);
    this.name = "GitHubError";
    this.status = status;
    this.url = url;
  }
}
