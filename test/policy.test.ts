import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { findPolicy, issueLaneRepos, loadWatchlist, prLaneRepos, repoRoot } from "../src/policy/load.ts";
import { renderPlaybook } from "../src/policy/playbook.ts";
import { isStale, PolicyValidationError, policyAgeDays, validateWatchlist } from "../src/policy/schema.ts";

const watchlist = loadWatchlist();

/** Fixed so generated output is deterministic regardless of when tests run. */
const FIXED_NOW = new Date("2026-08-14T00:00:00Z");

describe("the committed watchlist", () => {
  it("validates", () => {
    expect(() => loadWatchlist()).not.toThrow();
    expect(watchlist.repos.length).toBeGreaterThanOrEqual(12);
  });

  it("sources and dates every single policy — the rule the file exists for", () => {
    for (const p of watchlist.repos) {
      expect(p.sourceUrl, p.repo).toMatch(/^https:\/\/github\.com\//);
      expect(p.verifiedAt, p.repo).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(policyAgeDays(p, FIXED_NOW), p.repo).toBeGreaterThanOrEqual(0);
    }
  });

  it("documents a reason for every exclusion", () => {
    expect(watchlist.exclusions.length).toBeGreaterThan(0);
    for (const e of watchlist.exclusions) {
      expect(e.reason.length, e.repo).toBeGreaterThan(40);
    }
  });

  it("keeps excluded repos out of the watchlist", () => {
    for (const e of watchlist.exclusions) {
      expect(findPolicy(watchlist, e.repo)).toBeUndefined();
    }
  });
});

describe("the lane model — the finding that changed the brief", () => {
  it("routes inspector to the issue lane with no outsider PR path", () => {
    const inspector = findPolicy(watchlist, "modelcontextprotocol/inspector");
    expect(inspector).toBeDefined();
    expect(inspector?.lane).toBe("issue");
    expect(inspector?.prPolicy).toBe("maintainers-only");
    expect(inspector?.claimComments).toBe("n/a");
    expect(inspector?.versionLabels).toEqual(["v1", "v2"]);
  });

  it("keeps typescript-sdk as a real merged-PR lane", () => {
    const sdk = findPolicy(watchlist, "modelcontextprotocol/typescript-sdk");
    expect(sdk?.lane).toBe("pr");
    expect(sdk?.skipIssueFirstWhen).toBeDefined();
    const labels = sdk?.labelRules ?? [];
    expect(labels.find((l) => l.label === "help wanted")?.action).toBe("target");
    // `ready for work` is reserved for maintainers — targeting it wastes the work.
    expect(labels.find((l) => l.label === "ready for work")?.action).toBe("avoid");
  });

  it("records that vercel/ai credits the issue author", () => {
    expect(findPolicy(watchlist, "vercel/ai")?.creditsIssueAuthor).toBe(true);
  });

  it("records that fastmcp forbids claiming comments", () => {
    const fastmcp = findPolicy(watchlist, "PrefectHQ/fastmcp");
    expect(fastmcp?.claimComments).toBe("forbidden");
    expect(fastmcp?.labelRules.find((l) => l.label === "prs welcome")?.action).toBe("skips-gate");
  });

  it("records python-sdk's mandatory AI disclosure", () => {
    expect(findPolicy(watchlist, "modelcontextprotocol/python-sdk")?.disclosure).toBe("required");
  });

  it("records continue's hyphenated good-first-issue label", () => {
    // A query written for "good first issue" silently returns nothing here.
    const cont = findPolicy(watchlist, "continuedev/continue");
    expect(cont?.labelRules.some((l) => l.label === "good-first-issue")).toBe(true);
  });

  it("populates both lanes", () => {
    expect(prLaneRepos(watchlist).length).toBeGreaterThan(0);
    expect(issueLaneRepos(watchlist).length).toBeGreaterThan(0);
  });
});

describe("validation rejects incoherent policy", () => {
  const base = {
    repo: "a/b",
    tier: 1,
    stack: ["ts"],
    lane: "issue",
    prPolicy: "maintainers-only",
    claimComments: "n/a",
    disclosure: "none",
    personalUse: false,
    headline: "h",
    autoCloseTriggers: [],
    labelRules: [],
    notes: [],
    sourceUrl: "https://github.com/a/b/blob/main/CONTRIBUTING.md",
    verifiedAt: "2026-08-14",
    staleAfterDays: 30,
  };
  const wrap = (repo: unknown) => ({ version: 1, repos: [repo], exclusions: [] });

  it("accepts a coherent entry", () => {
    expect(() => validateWatchlist(wrap(base))).not.toThrow();
  });

  it("rejects a maintainers-only repo claiming a PR lane", () => {
    expect(() => validateWatchlist(wrap({ ...base, lane: "pr" }))).toThrow(PolicyValidationError);
  });

  it("rejects a policy with no source", () => {
    expect(() => validateWatchlist(wrap({ ...base, sourceUrl: "" }))).toThrow(PolicyValidationError);
  });

  it("rejects an undated policy", () => {
    expect(() => validateWatchlist(wrap({ ...base, verifiedAt: "Aug 2026" }))).toThrow(PolicyValidationError);
  });

  it("rejects duplicate repos", () => {
    expect(() => validateWatchlist({ version: 1, repos: [base, base], exclusions: [] })).toThrow(
      PolicyValidationError,
    );
  });

  it("rejects an unexplained exclusion", () => {
    expect(() =>
      validateWatchlist({
        version: 1,
        repos: [],
        exclusions: [{ repo: "a/b", reason: "no", verifiedAt: "2026-08-14" }],
      }),
    ).toThrow(PolicyValidationError);
  });
});

describe("staleness", () => {
  const p = { ...watchlist.repos[0]! };
  it("is not stale on the day it was verified", () => {
    expect(isStale(p, new Date(`${p.verifiedAt}T12:00:00Z`))).toBe(false);
  });
  it("is stale past its window", () => {
    const later = new Date(Date.parse(`${p.verifiedAt}T00:00:00Z`) + (p.staleAfterDays + 2) * 86_400_000);
    expect(isStale(p, later)).toBe(true);
  });
});

describe("PLAYBOOK.md is generated, not written", () => {
  it("is deterministic", () => {
    expect(renderPlaybook(watchlist)).toBe(renderPlaybook(watchlist));
  });

  it("matches the committed file", () => {
    const committed = readFileSync(resolve(repoRoot(), "PLAYBOOK.md"), "utf8");
    expect(renderPlaybook(watchlist)).toBe(committed);
  });

  it("carries every repo and every exclusion", () => {
    const md = renderPlaybook(watchlist);
    for (const p of watchlist.repos) expect(md).toContain(p.repo);
    for (const e of watchlist.exclusions) expect(md).toContain(e.repo);
  });
});
