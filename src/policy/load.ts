import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BRAND } from "../brand.ts";
import { type RepoPolicy, validateWatchlist, type Watchlist } from "./schema.ts";

/** The repo root, derived from this file's location rather than from cwd. */
export function repoRoot(): string {
  return resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
}

export function watchlistPath(root = repoRoot()): string {
  return resolve(root, BRAND.watchlistFile);
}

/**
 * Reads and validates the watchlist. Read at runtime rather than imported so the
 * config can be edited without a rebuild — which means validation is not optional.
 */
export function loadWatchlist(path = watchlistPath()): Watchlist {
  const raw = readFileSync(path, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (cause) {
    throw new Error(`${path} is not valid JSON`, { cause });
  }
  return validateWatchlist(parsed);
}

export function findPolicy(watchlist: Watchlist, repo: string): RepoPolicy | undefined {
  const needle = repo.toLowerCase();
  return watchlist.repos.find((r) => r.repo.toLowerCase() === needle);
}

/** Repos whose issues can be acted on via a PR Bruno could actually merge. */
export function prLaneRepos(watchlist: Watchlist): readonly RepoPolicy[] {
  return watchlist.repos.filter((r) => r.lane === "pr" || r.lane === "both");
}

/** Repos where the contribution is the issue (or a prompt submission). */
export function issueLaneRepos(watchlist: Watchlist): readonly RepoPolicy[] {
  return watchlist.repos.filter((r) => r.lane === "issue" || r.lane === "both");
}
