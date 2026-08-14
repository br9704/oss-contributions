/**
 * Raw run artifacts.
 *
 * Every scan writes its full result to `runs/<timestamp>.json` and never
 * overwrites one. Borrowed from ctxbench's rule that raw artifacts are
 * committed: if the queue later says an issue scored well, the run that said so
 * is still on disk to be argued with.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ScanResult } from "./scan.ts";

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
