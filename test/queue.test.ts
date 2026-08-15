import { describe, expect, it } from "vitest";
import type { Candidate } from "../src/candidate.ts";
import { findPolicy, loadWatchlist } from "../src/policy/load.ts";
import { queueAgeHours, type StoredQueue } from "../src/queue/store.ts";
import { nextAction, type QueueMeta, renderQueue } from "../src/queue/write.ts";
import { renderTerminal } from "../src/report/terminal.ts";
import { Style } from "../src/report/style.ts";
import { diversify, rank, scoreCandidate } from "../src/score/index.ts";
import type { ScoreContext } from "../src/score/signals.ts";

const NOW = new Date("2026-08-14T00:00:00Z");
const watchlist = loadWatchlist();
const inspector = findPolicy(watchlist, "modelcontextprotocol/inspector")!;
const sdk = findPolicy(watchlist, "modelcontextprotocol/typescript-sdk")!;
const servers = findPolicy(watchlist, "modelcontextprotocol/servers")!;
const fastmcp = findPolicy(watchlist, "PrefectHQ/fastmcp")!;
const pythonSdk = findPolicy(watchlist, "modelcontextprotocol/python-sdk")!;
const vercel = findPolicy(watchlist, "vercel/ai")!;

function candidate(over: Partial<Candidate> = {}): Candidate {
  return {
    repo: sdk.repo,
    number: 1,
    title: "stdio transport drops the last message",
    url: "https://github.com/x/y/issues/1",
    createdAt: "2026-08-13T00:00:00Z",
    updatedAt: "2026-08-13T00:00:00Z",
    comments: 0,
    reactions: 0,
    labels: ["bug"],
    lane: "pr",
    hasLinkedPR: undefined,
    bodyExcerpt: "it hangs",
    reproPresent: true,
    firstSeenAt: "2026-08-13T00:00:00Z",
    personalUse: true,
    ...over,
  };
}

const ctx = (policy: typeof sdk): ScoreContext => ({
  now: NOW,
  policy,
  stats: { engagementRate: 0.5, sampleSize: 20 },
});

const meta: QueueMeta = {
  scannedAt: "2026-08-14T09:00:00.000Z",
  consideredCount: 604,
  repoCount: 12,
  drift: [],
  stalePolicies: [],
};

describe("diversify — the fix for a queue that offered one repo", () => {
  it("caps how many slots one repo can take when there is diversity to spend", () => {
    const many = Array.from({ length: 8 }, (_, i) =>
      scoreCandidate(candidate({ repo: servers.repo, number: i + 1 }), ctx(servers)),
    );
    const mixed = [
      ...many,
      scoreCandidate(candidate({ repo: sdk.repo, number: 91 }), ctx(sdk)),
      scoreCandidate(candidate({ repo: sdk.repo, number: 92 }), ctx(sdk)),
      scoreCandidate(candidate({ repo: fastmcp.repo, number: 93 }), ctx(fastmcp)),
      scoreCandidate(candidate({ repo: pythonSdk.repo, number: 94 }), ctx(pythonSdk)),
    ];
    const out = diversify(mixed, 5, 2);
    expect(out.filter((s) => s.candidate.repo === servers.repo)).toHaveLength(2);
    expect(new Set(out.map((s) => s.candidate.repo)).size).toBeGreaterThanOrEqual(3);
    expect(out).toHaveLength(5);
  });

  it("prefers a short-by-diversity queue over none, filling from overflow only as a last resort", () => {
    // Two repos, cap 5, per-repo 2: the cap cannot be honoured, so overflow
    // fills rather than handing back a two-item queue.
    const many = Array.from({ length: 8 }, (_, i) =>
      scoreCandidate(candidate({ repo: servers.repo, number: i + 1 }), ctx(servers)),
    );
    const out = diversify([...many, scoreCandidate(candidate({ repo: sdk.repo, number: 99 }), ctx(sdk))], 5, 2);
    expect(out).toHaveLength(5);
    expect(out.filter((s) => s.candidate.repo === sdk.repo)).toHaveLength(1);
  });

  it("falls back to overflow rather than returning a short queue", () => {
    // Only one repo has candidates: the cap must not starve the queue.
    const only = Array.from({ length: 6 }, (_, i) =>
      scoreCandidate(candidate({ repo: servers.repo, number: i + 1 }), ctx(servers)),
    );
    expect(diversify(only, 5, 2)).toHaveLength(5);
  });

  it("keeps the best of a repo, not an arbitrary two", () => {
    const strong = scoreCandidate(candidate({ repo: servers.repo, number: 1, reproPresent: true }), ctx(servers));
    const weak = scoreCandidate(
      candidate({ repo: servers.repo, number: 2, reproPresent: false, comments: 20, createdAt: "2025-01-01T00:00:00Z" }),
      ctx(servers),
    );
    const out = diversify([strong, weak], 5, 1);
    expect(out[0]?.candidate.number).toBe(1);
  });
});

describe("next action is derived from the repo's real policy", () => {
  it("tells you not to send a diff to a maintainers-only repo", () => {
    const action = nextAction(inspector);
    expect(action).toContain("issue");
    expect(action.toLowerCase()).toContain("prompt");
  });

  it("tells you never to claim on a repo that forbids it", () => {
    expect(nextAction(fastmcp)).toContain("Do NOT comment to claim");
  });

  it("names the escape hatch on an issue-first repo", () => {
    expect(nextAction(sdk)).toContain("tests demonstrating the fix");
  });

  it("is direct where PRs are simply open", () => {
    expect(nextAction(servers)).toContain("failing test");
  });
});

describe("CANDIDATES.md", () => {
  const queue = rank({
    candidates: [candidate(), candidate({ repo: inspector.repo, number: 2, lane: "issue" })],
    watchlist,
    now: NOW,
  });

  it("states plainly that the tool acted on nothing", () => {
    const md = renderQueue(queue, meta);
    expect(md).toContain("It did not act on any of them");
    expect(md).toContain("src/guard.ts");
  });

  it("renders both lanes with their headings", () => {
    const md = renderQueue(queue, meta);
    expect(md).toContain("## PR lane");
    expect(md).toContain("## Issue lane");
  });

  it("carries each repo's rules and a dated source link", () => {
    const md = renderQueue(queue, meta);
    expect(md).toContain("**Rules:**");
    expect(md).toContain("Policy verified");
    expect(md).toContain("CONTRIBUTING");
  });

  it("shows the scoring reasons, not just the number", () => {
    const md = renderQueue(queue, meta);
    expect(md).toContain("**Why it scored:**");
    expect(md).toContain("MCP protocol work");
  });

  it("surfaces a disclosure requirement where one exists", () => {
    const withPython = rank({
      candidates: [candidate({ repo: pythonSdk.repo, number: 5 })],
      watchlist,
      now: NOW,
    });
    expect(renderQueue(withPython, meta)).toContain("AI assistance must be disclosed");
  });

  it("warns loudly when a repo changed its rules", () => {
    const md = renderQueue(queue, { ...meta, drift: [{ repo: "vercel/ai" }] });
    expect(md).toContain("Contribution rules changed");
    expect(md).toContain("vercel/ai");
  });

  it("says so when a lane is empty rather than omitting it", () => {
    const empty = rank({ candidates: [], watchlist, now: NOW });
    const md = renderQueue(empty, meta);
    expect(md.match(/\*Nothing this week\.\*/g)).toHaveLength(2);
  });

  it("is deterministic for the same input", () => {
    expect(renderQueue(queue, meta)).toBe(renderQueue(queue, meta));
  });
});

describe("terminal render", () => {
  const queue = rank({
    candidates: [candidate(), candidate({ repo: vercel.repo, number: 3, lane: "issue" })],
    watchlist,
    now: NOW,
  });

  it("emits zero ANSI when colour is gated off", () => {
    const out = renderTerminal(queue, { ...meta, drift: [], stalePolicies: [] }, new Style({ isTTY: false }));
    // eslint-disable-next-line no-control-regex
    expect(out).not.toMatch(/\[/);
  });

  it("shows both lane headings and the disclaimer", () => {
    const out = renderTerminal(queue, { ...meta, drift: [], stalePolicies: [] }, new Style({ isTTY: false }));
    expect(out).toContain("PR LANE");
    expect(out).toContain("ISSUE LANE");
    expect(out).toContain("acted on none of them");
  });

  it("warns when the queue has gone stale", () => {
    const out = renderTerminal(
      queue,
      { ...meta, queueAgeHours: 24 * 30, drift: [], stalePolicies: [] },
      new Style({ isTTY: false }),
    );
    expect(out).toContain("30 days old");
  });

  it("does not nag about a fresh queue", () => {
    const out = renderTerminal(
      queue,
      { ...meta, queueAgeHours: 2, drift: [], stalePolicies: [] },
      new Style({ isTTY: false }),
    );
    expect(out).not.toContain("run a scan");
  });
});

describe("queue age", () => {
  it("is undefined with no stored queue", () => {
    expect(queueAgeHours(undefined, NOW)).toBeUndefined();
  });

  it("measures hours since the scan", () => {
    const stored = { meta: { ...meta, scannedAt: "2026-08-13T00:00:00.000Z" }, queue: rank({ candidates: [], watchlist, now: NOW }) } as StoredQueue;
    expect(queueAgeHours(stored, NOW)).toBe(24);
  });
});
