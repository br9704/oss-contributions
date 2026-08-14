/**
 * The templates encode the same policy facts the scanner does. If the two drift,
 * the queue tells Bruno one thing and the template he opens next tells him
 * another — and following the wrong one gets a contribution closed.
 *
 * These tests assert the templates stay consistent with `watchlist.json`.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadWatchlist, repoRoot } from "../src/policy/load.ts";

const root = repoRoot();
const read = (path: string): string => readFileSync(resolve(root, path), "utf8");

const watchlist = loadWatchlist();
const voice = read("templates/VOICE.md");
const bug = read("templates/issue-bug.md");
const prompt = read("templates/issue-prompt-submission.md");
const pr = read("templates/pr-description.md");
const checklist = read("CHECKLIST.md");
const all = [voice, bug, prompt, pr, checklist].join("\n");

/**
 * Markdown wraps at 100 columns and quotes carry a leading `>`, so assertions on
 * prose must ignore both or they break on reflow rather than on meaning.
 */
const flat = (s: string): string => s.replace(/^\s*>\s?/gm, "").replace(/\s+/g, " ");

describe("the templates agree with the policy data", () => {
  it("carries the disclosure requirement for every repo that has one", () => {
    const requiring = watchlist.repos.filter((p) => p.disclosure !== "none");
    expect(requiring.length).toBeGreaterThan(0);
    for (const policy of requiring) {
      const short = policy.repo.split("/")[1]!;
      expect(all, `${policy.repo} disclosure`).toContain(short);
    }
    expect(pr.toLowerCase()).toContain("disclos");
  });

  it("warns about claiming comments wherever a repo forbids them", () => {
    const forbidding = watchlist.repos.filter((p) => p.claimComments === "forbidden");
    expect(forbidding.length).toBeGreaterThan(0);
    for (const policy of forbidding) {
      expect(all).toContain(policy.repo.split("/")[1]!);
    }
    expect(flat(checklist)).toContain("can I work on this?");
    expect(flat(voice)).toContain("Please assign me");
  });

  it("tells you not to send a diff to a maintainers-only repo", () => {
    const maintainersOnly = watchlist.repos.filter((p) => p.prPolicy === "maintainers-only");
    expect(maintainersOnly.length).toBeGreaterThan(0);
    for (const policy of maintainersOnly) {
      expect(prompt).toContain(policy.repo);
    }
    expect(flat(prompt)).toContain("Do not attach a diff");
  });

  it("names the version labels a repo requires", () => {
    for (const policy of watchlist.repos) {
      if (policy.versionLabels === undefined) continue;
      for (const label of policy.versionLabels) {
        expect(bug + prompt).toContain(label);
      }
    }
  });

  it("mentions co-authorship credit where a project gives it", () => {
    const crediting = watchlist.repos.filter((p) => p.creditsIssueAuthor === true);
    expect(crediting.length).toBeGreaterThan(0);
    expect(flat(bug + checklist)).toContain("co-authorship");
  });

  it("mentions the CLA where one is required", () => {
    const withCla = watchlist.repos.filter((p) => p.cla === true);
    expect(withCla.length).toBeGreaterThan(0);
    expect(pr).toContain("CLA");
  });
});

describe("the checklist holds the non-negotiables", () => {
  it("keeps the curl rule — never submit an unreproduced fix", () => {
    expect(flat(checklist)).toContain("cannot reproduce");
    expect(checklist.toLowerCase()).toContain("curl rule");
  });

  it("puts the failing test before the fix", () => {
    expect(checklist.indexOf("Failing test first")).toBeGreaterThan(-1);
    expect(checklist.indexOf("Failing test first")).toBeLessThan(checklist.indexOf("Match the project"));
  });

  it("states the revised success metric, not the one the brief opened with", () => {
    // Two of five Tier-1 repos will never merge an outside PR.
    expect(flat(checklist)).toContain("landed contributions");
    expect(flat(checklist)).toContain("prompt submission");
  });

  it("names the star-farming patterns to avoid", () => {
    for (const pattern of ["typo fixes", "badge", "dependency", "awesome lists"]) {
      expect(checklist.toLowerCase()).toContain(pattern);
    }
  });

  it("points at the maintainership path, which is the highest-value move", () => {
    expect(checklist).toContain("#inspector-dev");
  });
});

describe("voice", () => {
  it("bans the tells that get contributions closed", () => {
    for (const tell of ["I hope this helps", "Great project", "Can I work on this?"]) {
      expect(flat(voice)).toContain(tell);
    }
  });

  it("gives a disclosure line that reads like a person", () => {
    expect(flat(voice)).toContain("I reproduced it and wrote the test myself");
  });
});
