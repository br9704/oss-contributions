import { describe, expect, it } from "vitest";
import type { Candidate } from "../src/candidate.ts";
import { findPolicy, loadWatchlist } from "../src/policy/load.ts";
import type { RepoPolicy, Watchlist } from "../src/policy/schema.ts";
import { computeRepoStats, rank, scoreCandidate } from "../src/score/index.ts";
import {
  engagement,
  freshness,
  gateOpen,
  laneFit,
  personalUse,
  reproducible,
  type ScoreContext,
  stackMatch,
  uncontested,
  WEIGHTS,
} from "../src/score/signals.ts";

const NOW = new Date("2026-08-14T00:00:00Z");
const watchlist = loadWatchlist();
const inspector = findPolicy(watchlist, "modelcontextprotocol/inspector")!;
const sdk = findPolicy(watchlist, "modelcontextprotocol/typescript-sdk")!;
const vercel = findPolicy(watchlist, "vercel/ai")!;
const fastmcp = findPolicy(watchlist, "PrefectHQ/fastmcp")!;
const goose = findPolicy(watchlist, "block/goose")!;

function candidate(over: Partial<Candidate> = {}): Candidate {
  return {
    repo: "modelcontextprotocol/inspector",
    number: 1,
    title: "Something is broken",
    url: "https://github.com/x/y/issues/1",
    createdAt: "2026-08-13T00:00:00Z",
    updatedAt: "2026-08-13T00:00:00Z",
    comments: 0,
    reactions: 0,
    labels: [],
    lane: "issue",
    hasLinkedPR: undefined,
    bodyExcerpt: "",
    reproPresent: false,
    firstSeenAt: "2026-08-13T00:00:00Z",
    personalUse: false,
    ...over,
  };
}

function ctx(policy: RepoPolicy, over: Partial<ScoreContext> = {}): ScoreContext {
  return { now: NOW, policy, stats: { engagementRate: 0.5, sampleSize: 20 }, ...over };
}

describe("stack match", () => {
  it("ranks MCP protocol work highest", () => {
    const s = stackMatch(candidate({ title: "stdio transport drops the last message" }), ctx(sdk));
    expect(s.points).toBe(WEIGHTS.stackMatch);
    expect(s.why).toContain("MCP protocol");
  });

  // Tightened in Sprint 8: "tool", "prompt" and "resource" appear in nearly
  // every issue in an MCP repo, so the strongest signal fired almost universally.
  it("no longer treats generic vocabulary as protocol work", () => {
    const s = stackMatch(candidate({ title: "Log exceptions in tool calls", bodyExcerpt: "" }), ctx(sdk));
    expect(s.points).toBeLessThan(WEIGHTS.stackMatch);
  });

  it("still rewards a TypeScript repo without MCP wording", () => {
    const s = stackMatch(candidate({ title: "button misaligned" }), ctx(vercel));
    expect(s.points).toBeGreaterThan(0);
    expect(s.points).toBeLessThan(WEIGHTS.stackMatch);
  });

  it("scores Python below TypeScript", () => {
    const py = stackMatch(candidate({ title: "widget" }), ctx(goose));
    const ts = stackMatch(candidate({ title: "widget" }), ctx(vercel));
    expect(py.points).toBeLessThan(ts.points);
  });
});

describe("lane fit — the scoring consequence of the brief's correction", () => {
  it("rewards a reachable PR lane fully", () => {
    expect(laneFit(candidate(), ctx(sdk)).points).toBe(WEIGHTS.laneFit);
  });

  it("treats a credited issue lane as equal to a PR lane", () => {
    // vercel/ai credits the issue author with co-authorship on the fix.
    expect(laneFit(candidate(), ctx(vercel)).points).toBe(WEIGHTS.laneFit);
  });

  it("discounts an issue lane with no credit", () => {
    const s = laneFit(candidate(), ctx(inspector));
    expect(s.points).toBeLessThan(WEIGHTS.laneFit);
    expect(s.why).toContain("maintainers implement it");
  });
});

describe("freshness", () => {
  it("is full for a recently opened issue", () => {
    expect(freshness(candidate({ createdAt: "2026-08-12T00:00:00Z" }), ctx(sdk)).points).toBe(WEIGHTS.freshness);
  });

  it("decays and reaches zero for an old issue", () => {
    const mid = freshness(candidate({ createdAt: "2026-07-20T00:00:00Z" }), ctx(sdk));
    const old = freshness(candidate({ createdAt: "2026-03-11T00:00:00Z" }), ctx(sdk));
    expect(mid.points).toBeGreaterThan(0);
    expect(mid.points).toBeLessThan(WEIGHTS.freshness);
    expect(old.points).toBe(0);
    expect(old.why).toContain("find out why");
  });

  // The bug the first live run exposed: an issue opened in March was scored as
  // "surfaced within the last week" because firstSeenAt is today on run one.
  it("does not call a months-old issue fresh just because the queue is new", () => {
    const s = freshness(
      candidate({ createdAt: "2026-03-11T00:00:00Z", firstSeenAt: "2026-08-14T00:00:00Z" }),
      ctx(sdk),
    );
    expect(s.points).toBe(0);
    expect(s.why).toContain("156 days old");
    expect(s.why).toContain("new to this queue, but not new");
  });

  it("handles an unparseable date without inventing a score", () => {
    expect(freshness(candidate({ createdAt: "not a date" }), ctx(sdk)).points).toBe(0);
  });
});

describe("contest signal", () => {
  it("rewards actual silence fully", () => {
    expect(uncontested(candidate({ comments: 0 }), ctx(sdk)).points).toBe(WEIGHTS.uncontested);
  });

  // Tightened in Sprint 8: `comments < 3` gave full marks to 81% of the live
  // pool, which makes it a constant rather than a signal.
  it("discounts an issue that already has replies", () => {
    const quiet = uncontested(candidate({ comments: 0 }), ctx(sdk)).points;
    const some = uncontested(candidate({ comments: 2 }), ctx(sdk)).points;
    const more = uncontested(candidate({ comments: 4 }), ctx(sdk)).points;
    expect(some).toBeLessThan(quiet);
    expect(more).toBeLessThan(some);
    expect(more).toBeGreaterThan(0);
  });

  it("gives nothing to a busy one", () => {
    expect(uncontested(candidate({ comments: 9 }), ctx(sdk)).points).toBe(0);
  });

  it("penalises a confirmed linked PR", () => {
    expect(uncontested(candidate({ hasLinkedPR: true }), ctx(sdk)).points).toBeLessThan(0);
  });

  it("does not penalise unknown linked-PR status", () => {
    expect(uncontested(candidate({ hasLinkedPR: undefined, comments: 0 }), ctx(sdk)).points).toBeGreaterThan(0);
  });
});

describe("reproduction and personal use", () => {
  it("rewards a described reproduction", () => {
    expect(reproducible(candidate({ reproPresent: true }), ctx(sdk)).points).toBe(WEIGHTS.repro);
  });

  it("warns rather than punishes when there is none", () => {
    const s = reproducible(candidate({ reproPresent: false }), ctx(sdk));
    expect(s.points).toBe(0);
    expect(s.why).toContain("confirm it exists");
  });

  it("rewards a tool he actually runs", () => {
    expect(personalUse(candidate({ personalUse: true }), ctx(sdk)).points).toBe(WEIGHTS.personalUse);
  });
});

describe("engagement proxy", () => {
  it("refuses to judge on a tiny sample", () => {
    const s = engagement(candidate(), ctx(sdk, { stats: { engagementRate: 1, sampleSize: 2 } }));
    expect(s.points).toBe(0);
    expect(s.why).toContain("too few");
  });

  it("scales with the rate and admits it is a proxy", () => {
    const s = engagement(candidate(), ctx(sdk, { stats: { engagementRate: 1, sampleSize: 50 } }));
    expect(s.points).toBe(WEIGHTS.engagement);
    expect(s.why).toContain("proxy");
  });
});

describe("label gates", () => {
  it("rewards a label that skips the repo's gate", () => {
    const s = gateOpen(candidate({ labels: ["prs welcome"] }), ctx(fastmcp));
    expect(s.points).toBe(WEIGHTS.gateOpen);
  });

  it("rewards a target label less than a gate-skipping one", () => {
    const target = gateOpen(candidate({ labels: ["help wanted"] }), ctx(sdk));
    expect(target.points).toBeGreaterThan(0);
    expect(target.points).toBeLessThan(WEIGHTS.gateOpen);
  });

  it("says so when the repo is assignment-gated with no shortcut", () => {
    expect(gateOpen(candidate(), ctx(fastmcp)).why).toContain("assignment-gated");
  });
});

describe("scoring is explainable", () => {
  it("attaches a why to every signal", () => {
    const scored = scoreCandidate(candidate(), ctx(sdk));
    expect(scored.signals).toHaveLength(8);
    for (const s of scored.signals) expect(s.why.length).toBeGreaterThan(5);
  });

  it("sums its own signals — the number is never independent of the reasons", () => {
    const scored = scoreCandidate(candidate({ reproPresent: true, personalUse: true }), ctx(sdk));
    expect(scored.score).toBe(scored.signals.reduce((n, s) => n + s.points, 0));
  });
});

describe("repo stats", () => {
  it("is zero for an empty repo", () => {
    expect(computeRepoStats([])).toEqual({ engagementRate: 0, sampleSize: 0 });
  });

  it("measures the fraction with discussion", () => {
    const stats = computeRepoStats([candidate({ comments: 0 }), candidate({ comments: 3 })]);
    expect(stats.engagementRate).toBe(0.5);
    expect(stats.sampleSize).toBe(2);
  });
});

describe("ranking", () => {
  const twoLaneWatchlist = { version: 1, repos: [sdk, inspector], exclusions: [] } as unknown as Watchlist;

  function many(repo: string, lane: Candidate["lane"], n: number): Candidate[] {
    return Array.from({ length: n }, (_, i) => candidate({ repo, lane, number: i + 1, comments: 0 }));
  }

  it("caps the queue — volume is the spam signal", () => {
    const queue = rank({
      candidates: [...many(sdk.repo, "pr", 50), ...many(inspector.repo, "issue", 50)],
      watchlist: twoLaneWatchlist,
      now: NOW,
      cap: 10,
    });
    expect(queue.prLane.length + queue.issueLane.length).toBeLessThanOrEqual(10);
    expect(queue.consideredCount).toBe(100);
  });

  it("reserves slots so the PR lane cannot crowd out the issue lane", () => {
    const queue = rank({
      candidates: [...many(sdk.repo, "pr", 50), ...many(inspector.repo, "issue", 50)],
      watchlist: twoLaneWatchlist,
      now: NOW,
      cap: 10,
      issueLaneFloor: 3,
    });
    expect(queue.issueLane.length).toBeGreaterThanOrEqual(3);
    expect(queue.prLane.length).toBeGreaterThan(0);
  });

  it("gives the issue lane the slack when the PR lane is empty", () => {
    const queue = rank({
      candidates: many(inspector.repo, "issue", 20),
      watchlist: twoLaneWatchlist,
      now: NOW,
      cap: 10,
    });
    expect(queue.prLane).toHaveLength(0);
    expect(queue.issueLane).toHaveLength(10);
  });

  it("is deterministic — ties never depend on input order", () => {
    const input = [...many(sdk.repo, "pr", 8)];
    const a = rank({ candidates: input, watchlist: twoLaneWatchlist, now: NOW });
    const b = rank({ candidates: [...input].reverse(), watchlist: twoLaneWatchlist, now: NOW });
    expect(a.prLane.map((s) => s.candidate.number)).toEqual(b.prLane.map((s) => s.candidate.number));
  });

  it("ranks a strong candidate above a weak one", () => {
    const strong = candidate({
      repo: sdk.repo,
      number: 1,
      title: "stdio transport drops the last message",
      reproPresent: true,
      personalUse: true,
      labels: ["help wanted"],
      comments: 1,
    });
    const weak = candidate({ repo: sdk.repo, number: 2, title: "typo in readme", createdAt: "2026-01-01T00:00:00Z", firstSeenAt: "2026-01-01T00:00:00Z", comments: 12 });
    const queue = rank({ candidates: [weak, strong], watchlist: twoLaneWatchlist, now: NOW });
    expect(queue.prLane[0]?.candidate.number).toBe(1);
  });
});
