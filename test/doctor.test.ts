import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { type Check, launchdPlistPath, lastLedgerEntry, runChecks, worstStatus } from "../src/doctor.ts";
import { repoRoot } from "../src/policy/load.ts";

const dirs: string[] = [];
function tempRoot(): string {
  const dir = mkdtempSync(resolve(tmpdir(), "ossq-doc-"));
  dirs.push(dir);
  // Doctor reads the watchlist; give the temp root the real one.
  writeFileSync(
    resolve(dir, "watchlist.json"),
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    require("node:fs").readFileSync(resolve(repoRoot(), "watchlist.json"), "utf8"),
  );
  return dir;
}
afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

const BASE = {
  now: new Date("2026-08-14T12:00:00Z"),
  nodeVersion: "v24.12.0",
  token: "gho_x",
  launchdInstalled: true,
  cclineResolvable: true,
};

const find = (checks: readonly Check[], name: string): Check | undefined => checks.find((c) => c.name === name);

describe("doctor", () => {
  it("passes a fully wired machine except for what genuinely is not there", () => {
    const root = tempRoot();
    const checks = runChecks({ ...BASE, root });
    expect(find(checks, "gh token")?.status).toBe("pass");
    expect(find(checks, "node")?.status).toBe("pass");
    expect(find(checks, "weekly job")?.status).toBe("pass");
  });

  it("warns rather than fails with no token — the atom path still works", () => {
    const checks = runChecks({ ...BASE, root: tempRoot(), token: undefined });
    const check = find(checks, "gh token");
    expect(check?.status).toBe("warn");
    expect(check?.detail).toContain("gh auth login");
  });

  it("FAILS on a node too old to run the statusline or the job", () => {
    // The engines floor is 20, but both surfaces execute TypeScript directly.
    const checks = runChecks({ ...BASE, root: tempRoot(), nodeVersion: "v20.11.0" });
    expect(find(checks, "node")?.status).toBe("fail");
    expect(worstStatus(checks)).toBe("fail");
  });

  it("reports the weekly job as not installed, with the command to install it", () => {
    const checks = runChecks({ ...BASE, root: tempRoot(), launchdInstalled: false });
    const check = find(checks, "weekly job");
    expect(check?.status).toBe("warn");
    expect(check?.detail).toContain("install.sh");
    expect(check?.detail).toContain("owner-gated");
  });

  it("warns when there is no queue yet", () => {
    const checks = runChecks({ ...BASE, root: tempRoot() });
    expect(find(checks, "queue")?.status).toBe("warn");
    expect(find(checks, "queue")?.detail).toContain("run");
  });

  it("warns when the queue has gone stale, pointing at the job", () => {
    const root = tempRoot();
    mkdirSync(resolve(root, "runs"), { recursive: true });
    writeFileSync(
      resolve(root, "runs", "queue.json"),
      JSON.stringify({
        meta: { scannedAt: "2026-07-01T00:00:00Z", consideredCount: 1, repoCount: 1, drift: [], stalePolicies: [] },
        queue: { prLane: [{}], issueLane: [], consideredCount: 1, cap: 10 },
      }),
    );
    const check = find(runChecks({ ...BASE, root }), "queue");
    expect(check?.status).toBe("warn");
    expect(check?.detail).toContain("days old");
    expect(check?.detail).toContain("launchctl");
  });

  it("reports a healthy queue with its lane split", () => {
    const root = tempRoot();
    mkdirSync(resolve(root, "runs"), { recursive: true });
    writeFileSync(
      resolve(root, "runs", "queue.json"),
      JSON.stringify({
        meta: { scannedAt: "2026-08-14T09:00:00Z", consideredCount: 604, repoCount: 12, drift: [], stalePolicies: [] },
        queue: { prLane: [{}, {}], issueLane: [{}], consideredCount: 604, cap: 10 },
      }),
    );
    const check = find(runChecks({ ...BASE, root }), "queue");
    expect(check?.status).toBe("pass");
    expect(check?.detail).toContain("3 candidates");
    expect(check?.detail).toContain("2 PR lane");
  });

  it("warns when ccline is not resolvable", () => {
    const checks = runChecks({ ...BASE, root: tempRoot(), cclineResolvable: false });
    expect(find(checks, "ccline segment")?.status).toBe("warn");
  });
});

describe("worstStatus", () => {
  it("escalates fail over warn over pass", () => {
    const c = (status: Check["status"]): Check => ({ name: "n", status, detail: "d" });
    expect(worstStatus([c("pass"), c("pass")])).toBe("pass");
    expect(worstStatus([c("pass"), c("warn")])).toBe("warn");
    expect(worstStatus([c("warn"), c("fail")])).toBe("fail");
  });
});

describe("ledger", () => {
  it("returns undefined when there is none", () => {
    expect(lastLedgerEntry(tempRoot())).toBeUndefined();
  });

  it("reads the last line, not the first", () => {
    const root = tempRoot();
    mkdirSync(resolve(root, "runs"), { recursive: true });
    writeFileSync(
      resolve(root, "runs", "ledger.jsonl"),
      `${JSON.stringify({ scannedAt: "2026-08-01T00:00:00Z", queued: 4 })}\n${JSON.stringify({ scannedAt: "2026-08-14T00:00:00Z", queued: 10 })}\n`,
    );
    expect(lastLedgerEntry(root)?.queued).toBe(10);
  });

  it("survives a truncated final line", () => {
    const root = tempRoot();
    mkdirSync(resolve(root, "runs"), { recursive: true });
    writeFileSync(resolve(root, "runs", "ledger.jsonl"), '{"scannedAt":"x","queued":1}\n{"broken');
    expect(lastLedgerEntry(root)).toBeUndefined();
  });
});

describe("launchd path", () => {
  it("points at the user LaunchAgents directory", () => {
    expect(launchdPlistPath("/Users/x")).toBe("/Users/x/Library/LaunchAgents/dev.jaamaa.ossq.plist");
  });
});
