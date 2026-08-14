/**
 * Scan-level behaviour, driven by a stub client so it is deterministic and
 * offline. The live path is exercised by `npm run live-check` and by Sprint 8.
 */
import { describe, expect, it } from "vitest";
import type { RawIssue } from "../src/candidate.ts";
import type { GitHubClient } from "../src/github/client.ts";
import type { Watchlist } from "../src/policy/schema.ts";
import { scan } from "../src/scan/scan.ts";
import type { RunState } from "../src/scan/state.ts";

const NOW = new Date("2026-08-14T00:00:00Z");

function policy(repo: string, over: Record<string, unknown> = {}) {
  return {
    repo,
    tier: 1 as const,
    stack: ["ts"],
    lane: "pr" as const,
    prPolicy: "open" as const,
    claimComments: "expected" as const,
    disclosure: "none" as const,
    personalUse: false,
    headline: "h",
    autoCloseTriggers: [],
    labelRules: [],
    notes: [],
    sourceUrl: "https://github.com/x/y/blob/main/CONTRIBUTING.md",
    verifiedAt: "2026-08-14",
    staleAfterDays: 30,
    ...over,
  };
}

function issue(n: number, over: Partial<RawIssue> = {}): RawIssue {
  return {
    number: n,
    title: `issue ${n}`,
    html_url: `https://github.com/a/b/issues/${n}`,
    created_at: `2026-08-${String(n).padStart(2, "0")}T00:00:00Z`,
    updated_at: "2026-08-14T00:00:00Z",
    comments: 0,
    body: "steps to reproduce: x",
    state: "open",
    labels: [],
    assignee: null,
    ...over,
  };
}

/**
 * A stub standing in for GitHubClient. `routes` maps a URL substring to data;
 * anything unmatched throws, which is how the atom fallback gets exercised.
 */
function stubClient(routes: { issues?: RawIssue[]; timeline?: Record<number, boolean>; contributingSha?: string }) {
  const calls: string[] = [];
  const client = {
    governor: { requests: { core: 0, search: 0 } },
    async get<T>(path: string): Promise<{ data: T; status: number; fromCache: boolean; etag: undefined; nextUrl: undefined }> {
      calls.push(path);
      const wrap = (data: unknown) => ({ data: data as T, status: 200, fromCache: false, etag: undefined, nextUrl: undefined });

      if (path.includes("/timeline")) {
        const num = Number(/issues\/(\d+)\/timeline/.exec(path)?.[1] ?? "0");
        const linked = routes.timeline?.[num] === true;
        return wrap(
          linked ? [{ event: "cross-referenced", source: { issue: { pull_request: {}, state: "open" } } }] : [],
        );
      }
      if (path.includes("/contents/CONTRIBUTING.md")) {
        if (routes.contributingSha === undefined) throw new Error("404");
        return wrap({ sha: routes.contributingSha });
      }
      if (path.includes("/issues?")) return wrap(routes.issues ?? []);
      throw new Error(`unrouted: ${path}`);
    },
  } as unknown as GitHubClient;
  return { client, calls };
}

function watchlistOf(repos: ReturnType<typeof policy>[]): Watchlist {
  return { version: 1, repos, exclusions: [] } as unknown as Watchlist;
}

function freshState(): RunState {
  return { firstSeen: {}, policySha: {} };
}

describe("scan", () => {
  it("keeps clean issues and reports per-repo counts", async () => {
    const { client } = stubClient({ issues: [issue(1), issue(2)] });
    const result = await scan({
      client,
      watchlist: watchlistOf([policy("a/b")]),
      state: freshState(),
      now: () => NOW,
    });

    expect(result.candidates).toHaveLength(2);
    expect(result.perRepo[0]?.kept).toBe(2);
    expect(result.duplicates).toBe(0);
  });

  it("drops an issue that already has an open PR against it, with a reason", async () => {
    const { client } = stubClient({ issues: [issue(1), issue(2)], timeline: { 2: true } });
    const result = await scan({
      client,
      watchlist: watchlistOf([policy("a/b")]),
      state: freshState(),
      now: () => NOW,
    });

    expect(result.contested).toBe(1);
    expect(result.candidates.map((c) => c.number)).toEqual([1]);
    const reasons = result.perRepo[0]?.exclusions.map((e) => e.reason) ?? [];
    expect(reasons.some((r) => r.includes("contested"))).toBe(true);
    // The repo's kept count must be reconciled, not left stale.
    expect(result.perRepo[0]?.kept).toBe(1);
  });

  it("leaves linked-PR unknown beyond the budget rather than assuming it is clear", async () => {
    const { client } = stubClient({ issues: [issue(1), issue(2), issue(3)], timeline: { 1: true } });
    const result = await scan({
      client,
      watchlist: watchlistOf([policy("a/b")]),
      state: freshState(),
      now: () => NOW,
      linkedPRBudget: 0,
    });

    expect(result.linkedPRChecked).toBe(0);
    expect(result.contested).toBe(0);
    for (const c of result.candidates) expect(c.hasLinkedPR).toBeUndefined();
  });

  it("collapses duplicates rather than double-counting an issue", async () => {
    // The same repo listed twice is the realistic way this happens.
    const { client } = stubClient({ issues: [issue(1)] });
    const result = await scan({
      client,
      watchlist: watchlistOf([policy("a/b"), policy("a/b")]),
      state: freshState(),
      now: () => NOW,
    });

    expect(result.candidates).toHaveLength(1);
    expect(result.duplicates).toBe(1);
  });

  it("records a CONTRIBUTING baseline on the first run and drift on a change", async () => {
    const state = freshState();
    const first = stubClient({ issues: [], contributingSha: "sha1" });
    const before = await scan({ client: first.client, watchlist: watchlistOf([policy("a/b")]), state, now: () => NOW });
    expect(before.drift).toEqual([]);

    const second = stubClient({ issues: [], contributingSha: "sha2" });
    const after = await scan({ client: second.client, watchlist: watchlistOf([policy("a/b")]), state, now: () => NOW });
    expect(after.drift).toEqual([{ repo: "a/b", previousSha: "sha1", currentSha: "sha2" }]);
  });

  it("flags policies past their re-verify window", async () => {
    const { client } = stubClient({ issues: [] });
    const result = await scan({
      client,
      watchlist: watchlistOf([policy("a/b", { verifiedAt: "2026-01-01", staleAfterDays: 30 })]),
      state: freshState(),
      now: () => NOW,
    });
    expect(result.stalePolicies).toEqual(["a/b"]);
  });

  it("preserves first-seen across runs so freshness means fresh to the queue", async () => {
    const state = freshState();
    const early = new Date("2026-08-01T00:00:00Z");
    const a = stubClient({ issues: [issue(1)] });
    await scan({ client: a.client, watchlist: watchlistOf([policy("a/b")]), state, now: () => early });

    const b = stubClient({ issues: [issue(1)] });
    const later = await scan({ client: b.client, watchlist: watchlistOf([policy("a/b")]), state, now: () => NOW });

    expect(later.candidates[0]?.firstSeenAt).toBe(early.toISOString());
  });
});
