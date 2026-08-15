/**
 * Pruning. The weekly launchd job runs unattended, so `runs/` and `.cache/`
 * must not grow without bound — and pruning must never be able to break a scan
 * or eat the evidence.
 */
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { CACHE_MAX_AGE_MS, DiskCache } from "../src/github/cache.ts";
import { KEEP_RUN_ARTIFACTS, pruneRunArtifacts, runFilename } from "../src/scan/artifact.ts";

const tempDirs: string[] = [];
function tempRoot(): string {
  const dir = mkdtempSync(resolve(tmpdir(), "ossq-prune-"));
  tempDirs.push(dir);
  return dir;
}
afterAll(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

/** Writes `count` artifacts an hour apart, oldest first. */
function seedRuns(root: string, count: number): string[] {
  mkdirSync(resolve(root, "runs"), { recursive: true });
  const names: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const iso = new Date(Date.UTC(2026, 0, 1, i)).toISOString();
    const name = runFilename(iso);
    writeFileSync(resolve(root, "runs", name), "{}\n", "utf8");
    names.push(name);
  }
  return names;
}

describe("pruneRunArtifacts", () => {
  it("keeps the newest `keep` artifacts and removes the rest", () => {
    const root = tempRoot();
    const names = seedRuns(root, 5);

    const removed = pruneRunArtifacts(root, 2);

    expect(removed.sort()).toEqual(names.slice(0, 3).sort());
    expect(readdirSync(resolve(root, "runs")).sort()).toEqual(names.slice(3).sort());
  });

  it("removes nothing when there are fewer artifacts than the cap", () => {
    const root = tempRoot();
    seedRuns(root, 3);
    expect(pruneRunArtifacts(root, 12)).toEqual([]);
    expect(readdirSync(resolve(root, "runs"))).toHaveLength(3);
  });

  it("never deletes the ledger, the queue or the first-seen state", () => {
    const root = tempRoot();
    seedRuns(root, 20);
    for (const keeper of ["ledger.jsonl", "queue.json", "state.json"]) {
      writeFileSync(resolve(root, "runs", keeper), "{}\n", "utf8");
    }

    pruneRunArtifacts(root, 1);

    const left = readdirSync(resolve(root, "runs"));
    expect(left).toContain("ledger.jsonl");
    expect(left).toContain("queue.json");
    expect(left).toContain("state.json");
    // one artifact + the three protected files
    expect(left).toHaveLength(4);
  });

  it("is a no-op on a root with no runs directory, never a throw", () => {
    expect(pruneRunArtifacts(tempRoot(), 5)).toEqual([]);
  });

  it("defaults to keeping a quarter of weekly runs", () => {
    expect(KEEP_RUN_ARTIFACTS).toBe(12);
    const root = tempRoot();
    seedRuns(root, KEEP_RUN_ARTIFACTS + 3);
    expect(pruneRunArtifacts(root)).toHaveLength(3);
  });
});

describe("DiskCache.prune", () => {
  const NOW = Date.UTC(2026, 7, 15);

  it("drops entries older than the max age and keeps fresh ones", () => {
    const dir = tempRoot();
    const cache = new DiskCache(dir);
    cache.set({ url: "https://x/fresh", etag: undefined, body: "a", fetchedAt: NOW - 1000, status: 200 });
    cache.set({
      url: "https://x/stale",
      etag: undefined,
      body: "b",
      fetchedAt: NOW - CACHE_MAX_AGE_MS - 1000,
      status: 200,
    });

    expect(cache.prune(CACHE_MAX_AGE_MS, NOW)).toBe(1);
    expect(cache.get("https://x/fresh")?.body).toBe("a");
    expect(cache.get("https://x/stale")).toBeUndefined();
  });

  it("drops entries it cannot parse, since `get` cannot read them either", () => {
    const dir = tempRoot();
    const cache = new DiskCache(dir);
    writeFileSync(resolve(dir, "corrupt.json"), "{not json", "utf8");
    expect(cache.prune(CACHE_MAX_AGE_MS, NOW)).toBe(1);
    expect(readdirSync(dir)).toHaveLength(0);
  });

  it("ignores non-JSON files in the cache directory", () => {
    const dir = tempRoot();
    const cache = new DiskCache(dir);
    writeFileSync(resolve(dir, "notes.txt"), "leave me", "utf8");
    expect(cache.prune(CACHE_MAX_AGE_MS, NOW)).toBe(0);
    expect(readdirSync(dir)).toEqual(["notes.txt"]);
  });

  it("returns 0 rather than throwing when the directory is gone", () => {
    const dir = tempRoot();
    const cache = new DiskCache(dir);
    rmSync(dir, { recursive: true, force: true });
    expect(cache.prune(CACHE_MAX_AGE_MS, NOW)).toBe(0);
  });
});
