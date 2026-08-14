/**
 * Run state — what the scanner remembers between weeks.
 *
 * Two things, both small and both load-bearing:
 *   firstSeen   — when an issue first entered the queue, so "fresh" means fresh
 *                 to Bruno rather than fresh to GitHub. An issue that has been
 *                 sitting in the queue for a month is not a new opportunity.
 *   policySha   — the content SHA of each repo's CONTRIBUTING at the last scan,
 *                 so a rules change is detected rather than assumed away.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

export interface RunState {
  firstSeen: Record<string, string>;
  policySha: Record<string, string>;
  lastRunAt?: string;
}

const EMPTY: RunState = { firstSeen: {}, policySha: {} };

export function statePath(root: string): string {
  return resolve(root, "runs", "state.json");
}

export function loadState(path: string): RunState {
  try {
    const parsed = JSON.parse(readFileSync(path, "utf8")) as Partial<RunState>;
    return {
      firstSeen: parsed.firstSeen ?? {},
      policySha: parsed.policySha ?? {},
      ...(parsed.lastRunAt !== undefined ? { lastRunAt: parsed.lastRunAt } : {}),
    };
  } catch {
    // No state yet, or unreadable: start clean. Losing history degrades the
    // freshness signal; it must never fail a scan.
    return { ...EMPTY, firstSeen: {}, policySha: {} };
  }
}

export function saveState(path: string, state: RunState): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

/** Returns the recorded first-seen timestamp, recording `now` if this is new. */
export function firstSeen(state: RunState, key: string, now: string): string {
  const existing = state.firstSeen[key];
  if (existing !== undefined) return existing;
  state.firstSeen[key] = now;
  return now;
}

export interface PolicyDrift {
  readonly repo: string;
  readonly previousSha: string;
  readonly currentSha: string;
}

/**
 * Records the current CONTRIBUTING SHA and reports a change.
 *
 * The first sighting is a baseline, not drift — otherwise every repo would look
 * changed on the first run and the warning would be trained out of usefulness.
 */
export function recordPolicySha(state: RunState, repo: string, sha: string): PolicyDrift | undefined {
  const previous = state.policySha[repo];
  state.policySha[repo] = sha;
  if (previous === undefined || previous === sha) return undefined;
  return { repo, previousSha: previous, currentSha: sha };
}
