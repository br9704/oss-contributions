/**
 * The rate-limit governor.
 *
 * Verified against live GitHub on 2026-08-14, and the reason this module exists:
 * the documented limits are not the limits that bite. Core REST sat at 4997/5000
 * while `search/issues` returned HTTP 403 "secondary rate limit" after roughly
 * three calls — even with four seconds between them. Search is documented as
 * 30/minute; in practice a burst of three is enough.
 *
 * So the two APIs get two different lanes:
 *   core   — generous, header-driven, effectively never the bottleneck
 *   search — serialised, slow by default, and backs off hard on a 403
 *
 * A weekly scan of a dozen repos fits inside core comfortably. Search is only
 * ever a supplement, and the governor makes that structural rather than a note.
 */

export type Lane = "core" | "search";

export interface GovernorOptions {
  /** Minimum gap between two search requests. */
  readonly searchIntervalMs?: number;
  /** Minimum gap between two core requests. */
  readonly coreIntervalMs?: number;
  /** How many times to retry a secondary-rate-limit rejection. */
  readonly maxRetries?: number;
  /** Stop issuing core requests when this little headroom is left. */
  readonly coreReserve?: number;
  /** Injected so tests don't actually sleep. */
  readonly sleep?: (ms: number) => Promise<void>;
  /** Injected so tests are deterministic. */
  readonly now?: () => number;
}

export interface RateSnapshot {
  limit: number | undefined;
  remaining: number | undefined;
  /** epoch seconds */
  reset: number | undefined;
}

const defaultSleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export class RateLimitExhaustedError extends Error {
  constructor(lane: Lane, detail: string) {
    super(`${lane} rate limit exhausted: ${detail}`);
    this.name = "RateLimitExhaustedError";
  }
}

export class Governor {
  readonly #searchIntervalMs: number;
  readonly #coreIntervalMs: number;
  readonly #maxRetries: number;
  readonly #coreReserve: number;
  readonly #sleep: (ms: number) => Promise<void>;
  readonly #now: () => number;

  #lastAt: Record<Lane, number> = { core: 0, search: 0 };
  #chain: Promise<unknown> = Promise.resolve();
  #observed: Record<Lane, RateSnapshot> = {
    core: { limit: undefined, remaining: undefined, reset: undefined },
    search: { limit: undefined, remaining: undefined, reset: undefined },
  };
  #requests: Record<Lane, number> = { core: 0, search: 0 };
  #backoffs = 0;

  constructor(opts: GovernorOptions = {}) {
    // 10s between searches is deliberately slower than the documented 2s/request.
    // Three rapid calls is what actually tripped the secondary limit.
    this.#searchIntervalMs = opts.searchIntervalMs ?? 10_000;
    this.#coreIntervalMs = opts.coreIntervalMs ?? 120;
    this.#maxRetries = opts.maxRetries ?? 4;
    this.#coreReserve = opts.coreReserve ?? 100;
    this.#sleep = opts.sleep ?? defaultSleep;
    this.#now = opts.now ?? (() => Date.now());
  }

  get requests(): Readonly<Record<Lane, number>> {
    return { ...this.#requests };
  }

  get backoffs(): number {
    return this.#backoffs;
  }

  snapshot(lane: Lane): RateSnapshot {
    return { ...this.#observed[lane] };
  }

  /** Learn the real budget from the response we just got. */
  observe(lane: Lane, headers: Headers): void {
    const num = (name: string): number | undefined => {
      const raw = headers.get(name);
      if (raw === null) return undefined;
      const n = Number(raw);
      return Number.isFinite(n) ? n : undefined;
    };
    this.#observed[lane] = {
      limit: num("x-ratelimit-limit"),
      remaining: num("x-ratelimit-remaining"),
      reset: num("x-ratelimit-reset"),
    };
  }

  /**
   * Runs `task` in the given lane, serialised against every other governed call,
   * spaced by the lane's interval, and retried with exponential backoff when the
   * response says we have been secondary-rate-limited.
   *
   * `task` reports back whether it was throttled rather than throwing, so the
   * governor can distinguish "GitHub said slow down" from a real failure.
   */
  async run<T>(lane: Lane, task: () => Promise<{ value: T; throttled?: ThrottleSignal }>): Promise<T> {
    // One chain for every lane: two lanes running concurrently is exactly how a
    // burst gets assembled by accident.
    const result = this.#chain.then(() => this.#execute(lane, task));
    this.#chain = result.catch(() => undefined);
    return result;
  }

  async #execute<T>(
    lane: Lane,
    task: () => Promise<{ value: T; throttled?: ThrottleSignal }>,
  ): Promise<T> {
    let attempt = 0;

    for (;;) {
      await this.#waitForSlot(lane);
      this.#lastAt[lane] = this.#now();
      this.#requests[lane] += 1;

      const { value, throttled } = await task();
      if (throttled === undefined) return value;

      attempt += 1;
      this.#backoffs += 1;
      if (attempt > this.#maxRetries) {
        throw new RateLimitExhaustedError(lane, `still throttled after ${this.#maxRetries} retries`);
      }
      await this.#sleep(this.#backoffMs(attempt, throttled));
    }
  }

  /** Honour `retry-after` when GitHub sends one; otherwise exponential. */
  #backoffMs(attempt: number, signal: ThrottleSignal): number {
    if (signal.retryAfterSeconds !== undefined) {
      return Math.max(1_000, signal.retryAfterSeconds * 1_000);
    }
    return Math.min(60_000, 2_000 * 2 ** (attempt - 1));
  }

  async #waitForSlot(lane: Lane): Promise<void> {
    const interval = lane === "search" ? this.#searchIntervalMs : this.#coreIntervalMs;
    const since = this.#now() - this.#lastAt[lane];
    if (this.#lastAt[lane] !== 0 && since < interval) {
      await this.#sleep(interval - since);
    }

    // Never spend the last of the core budget; leaving headroom means an
    // unrelated `gh` command still works while a scan is running.
    const snap = this.#observed[lane];
    if (lane === "core" && snap.remaining !== undefined && snap.remaining <= this.#coreReserve) {
      const resetMs = snap.reset !== undefined ? snap.reset * 1_000 - this.#now() : 60_000;
      if (resetMs > 0) {
        throw new RateLimitExhaustedError(
          "core",
          `${snap.remaining} requests left, reserve is ${this.#coreReserve}; resets in ${Math.ceil(resetMs / 1000)}s`,
        );
      }
    }
  }
}

export interface ThrottleSignal {
  readonly retryAfterSeconds?: number;
}

/**
 * GitHub signals a secondary rate limit with 403 (occasionally 429) plus either
 * a `retry-after` header or a message naming the limit. Status alone is not
 * enough: a 403 is also what a missing scope looks like.
 */
export function detectThrottle(status: number, headers: Headers, body: string): ThrottleSignal | undefined {
  if (status !== 403 && status !== 429) return undefined;

  const retryAfter = headers.get("retry-after");
  const looksSecondary = /secondary rate limit|abuse detection/i.test(body);
  const primaryExhausted = headers.get("x-ratelimit-remaining") === "0";

  if (retryAfter === null && !looksSecondary && !primaryExhausted) return undefined;

  const seconds = retryAfter === null ? undefined : Number(retryAfter);
  return Number.isFinite(seconds) && seconds !== undefined
    ? { retryAfterSeconds: seconds }
    : {};
}
