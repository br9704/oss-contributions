import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { candidateKey, detectRepro, excerpt, labelNames, normalize, type RawIssue } from "../src/candidate.ts";
import { findPolicy, loadWatchlist } from "../src/policy/load.ts";
import { runFilename } from "../src/scan/artifact.ts";
import { firstSeen, loadState, recordPolicySha, saveState, type RunState } from "../src/scan/state.ts";

const watchlist = loadWatchlist();
const inspector = findPolicy(watchlist, "modelcontextprotocol/inspector")!;
const sdk = findPolicy(watchlist, "modelcontextprotocol/typescript-sdk")!;

const tempDirs: string[] = [];
function tempDir(): string {
  const dir = mkdtempSync(resolve(tmpdir(), "ossq-state-"));
  tempDirs.push(dir);
  return dir;
}
afterAll(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

function issue(overrides: Partial<RawIssue> = {}): RawIssue {
  return {
    number: 101,
    title: "Inspector hangs on a stdio server that writes to stderr",
    html_url: "https://github.com/modelcontextprotocol/inspector/issues/101",
    created_at: "2026-08-01T00:00:00Z",
    updated_at: "2026-08-02T00:00:00Z",
    comments: 1,
    body: "Steps to reproduce:\n1. start the server\n2. watch it hang",
    state: "open",
    labels: [{ name: "bug" }, { name: "v2" }],
    assignee: null,
    ...overrides,
  };
}

describe("normalize filters", () => {
  it("keeps a clean unassigned open issue", () => {
    const { candidate, exclusion } = normalize(issue(), inspector, "2026-08-14T00:00:00Z");
    expect(exclusion).toBeUndefined();
    expect(candidate?.number).toBe(101);
    expect(candidate?.lane).toBe("issue");
    expect(candidate?.labels).toEqual(["bug", "v2"]);
    expect(candidate?.personalUse).toBe(true);
  });

  it("drops pull requests — the issues endpoint returns them too", () => {
    const { candidate, exclusion } = normalize(issue({ pull_request: {} }), inspector, "n");
    expect(candidate).toBeUndefined();
    expect(exclusion?.reason).toContain("pull request");
  });

  it("drops assigned issues, via either field", () => {
    expect(normalize(issue({ assignee: { login: "x" } }), inspector, "n").exclusion?.reason).toContain("assigned");
    expect(normalize(issue({ assignees: [{ login: "x" }] }), inspector, "n").exclusion?.reason).toContain("assigned");
  });

  it("drops closed issues", () => {
    expect(normalize(issue({ state: "closed" }), inspector, "n").exclusion?.reason).toContain("closed");
  });

  it("honours the repo's avoid labels", () => {
    // inspector's `v1` is legacy/security-only, and `waiting on spec` is blocked upstream.
    expect(normalize(issue({ labels: [{ name: "v1" }] }), inspector, "n").exclusion?.reason).toContain("v1");
    expect(
      normalize(issue({ labels: [{ name: "waiting on spec" }] }), inspector, "n").exclusion?.reason,
    ).toContain("waiting on spec");
  });

  it("matches avoid labels case-insensitively", () => {
    expect(normalize(issue({ labels: [{ name: "V1" }] }), inspector, "n").candidate).toBeUndefined();
  });

  it("does not apply one repo's avoid labels to another", () => {
    // `v1` means nothing in the SDK repo; it must not be filtered there.
    expect(normalize(issue({ labels: [{ name: "v1" }] }), sdk, "n").candidate).toBeDefined();
  });

  it("always explains a rejection", () => {
    const rejected = [
      normalize(issue({ pull_request: {} }), inspector, "n"),
      normalize(issue({ state: "closed" }), inspector, "n"),
      normalize(issue({ assignee: { login: "x" } }), inspector, "n"),
    ];
    for (const r of rejected) {
      expect(r.exclusion?.reason.length).toBeGreaterThan(5);
    }
  });

  it("leaves linked-PR status unknown rather than guessing", () => {
    // Guessing "no" here would promote a contested issue to the top of the queue.
    expect(normalize(issue(), inspector, "n").candidate?.hasLinkedPR).toBeUndefined();
  });
});

describe("label extraction", () => {
  it("handles both object and string label shapes", () => {
    expect(labelNames(issue({ labels: [{ name: "a" }, "b", {}] }))).toEqual(["a", "b"]);
  });
});

describe("reproduction detection", () => {
  it.each([
    "Steps to reproduce: run it",
    "## To Reproduce\nclick",
    "Expected behaviour: works. Actual behaviour: explodes",
    "Traceback (most recent call last)",
  ])("finds a repro in %s", (body) => {
    expect(detectRepro(body)).toBe(true);
  });

  it("treats a fenced code block as a repro signal", () => {
    expect(detectRepro("here:\n```\nnpx thing\n```")).toBe(true);
  });

  it("does not invent one", () => {
    expect(detectRepro("it would be nice if this were faster")).toBe(false);
    expect(detectRepro(null)).toBe(false);
    expect(detectRepro("")).toBe(false);
  });
});

describe("excerpt", () => {
  it("strips code fences, comments and whitespace", () => {
    expect(excerpt("a\n\n```js\ncode\n```\n<!-- hidden -->  b")).toBe("a b");
  });

  it("truncates with an ellipsis and never exceeds the limit", () => {
    const out = excerpt("x".repeat(500), 50);
    expect(out.length).toBeLessThanOrEqual(50);
    expect(out.endsWith("…")).toBe(true);
  });

  it("handles a null body", () => {
    expect(excerpt(null)).toBe("");
  });
});

describe("run state", () => {
  it("records first sighting once and keeps it", () => {
    const state: RunState = { firstSeen: {}, policySha: {} };
    expect(firstSeen(state, "a/b#1", "2026-08-01T00:00:00Z")).toBe("2026-08-01T00:00:00Z");
    // A later run must not reset it — that is what makes "fresh" mean fresh to the queue.
    expect(firstSeen(state, "a/b#1", "2026-09-01T00:00:00Z")).toBe("2026-08-01T00:00:00Z");
  });

  it("round-trips through disk", () => {
    const path = resolve(tempDir(), "state.json");
    const state: RunState = { firstSeen: { "a/b#1": "t" }, policySha: { "a/b": "sha" } };
    saveState(path, state);
    expect(loadState(path)).toMatchObject(state);
  });

  it("treats missing state as empty rather than failing a scan", () => {
    expect(loadState(resolve(tempDir(), "nope.json"))).toEqual({ firstSeen: {}, policySha: {} });
  });

  it("treats the first CONTRIBUTING sighting as a baseline, not drift", () => {
    const state: RunState = { firstSeen: {}, policySha: {} };
    expect(recordPolicySha(state, "a/b", "sha1")).toBeUndefined();
    expect(recordPolicySha(state, "a/b", "sha1")).toBeUndefined();
  });

  it("reports a real change", () => {
    const state: RunState = { firstSeen: {}, policySha: { "a/b": "sha1" } };
    expect(recordPolicySha(state, "a/b", "sha2")).toEqual({
      repo: "a/b",
      previousSha: "sha1",
      currentSha: "sha2",
    });
  });
});

describe("run artifacts", () => {
  it("produces a filesystem-safe name that still sorts chronologically", () => {
    const a = runFilename("2026-08-14T22-51-03.123Z".replace(/-/g, ":"));
    expect(a).not.toContain(":");
    expect(runFilename("2026-08-14T01:00:00.000Z") < runFilename("2026-08-14T02:00:00.000Z")).toBe(true);
  });
});

describe("candidate keys", () => {
  it("is stable and repo-scoped", () => {
    expect(candidateKey({ repo: "a/b", number: 7 })).toBe("a/b#7");
  });
});
