/**
 * Raw run artifacts.
 *
 * Every scan writes its full result to `runs/<timestamp>.json` and never
 * overwrites one. Borrowed from ctxbench's rule that raw artifacts are
 * committed: if the queue later says an issue scored well, the run that said so
 * is still on disk to be argued with.
 */
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ScanResult } from "./scan.ts";

/**
 * How many run artifacts to keep. Each is ~700 KB because it holds every
 * fetched issue body, and the weekly job would otherwise grow `runs/` without
 * bound on Bruno's machine. Twelve is a quarter of weekly runs — far enough
 * back to argue with a queue, short enough to stay under 10 MB.
 */
export const KEEP_RUN_ARTIFACTS = 12;

/** Files in `runs/` that are state or evidence, never a disposable artifact. */
const NOT_ARTIFACTS = new Set(["ledger.jsonl", "queue.json", "state.json"]);

export function runsDir(root: string): string {
  return resolve(root, "runs");
}

/** Filesystem-safe ISO timestamp: 2026-08-14T22-51-03-123Z */
export function runFilename(iso: string): string {
  return `${iso.replace(/[:.]/g, "-")}.json`;
}

export function writeRunArtifact(root: string, result: ScanResult): string {
  const dir = runsDir(root);
  mkdirSync(dir, { recursive: true });
  const path = resolve(dir, runFilename(result.startedAt));
  writeFileSync(path, `${JSON.stringify(result, null, 2)}\n`, "utf8");
  return path;
}

/**
 * Deletes all but the newest `keep` run artifacts, and returns the filenames
 * removed.
 *
 * Artifact names are the run's ISO timestamp with `:` and `.` replaced, which
 * sorts lexicographically in chronological order — so "newest" needs no `stat`
 * call and no clock.
 *
 * Fail-soft by construction: a scan that cannot tidy up is still a good scan,
 * so every filesystem error here is swallowed. The one thing it must never do
 * is delete the ledger, the queue or the first-seen state.
 */
export function pruneRunArtifacts(root: string, keep: number = KEEP_RUN_ARTIFACTS): string[] {
  const dir = runsDir(root);
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return [];
  }

  const artifacts = names.filter((n) => n.endsWith(".json") && !NOT_ARTIFACTS.has(n)).sort();
  const doomed = artifacts.slice(0, Math.max(0, artifacts.length - keep));

  const removed: string[] = [];
  for (const name of doomed) {
    try {
      unlinkSync(resolve(dir, name));
      removed.push(name);
    } catch {
      // A file we cannot remove is one we keep. Not an error.
    }
  }
  return removed;
}
