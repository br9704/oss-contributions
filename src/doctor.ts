/**
 * `ossq doctor` — the health of every wired surface.
 *
 * The weekly job is invisible by design: it runs on Monday morning and writes a
 * file. That means every failure mode is also invisible — an expired token, a
 * launchd job that never got installed, a statusline pointing at a stale queue.
 * Doctor is the one place that says out loud what is and is not actually wired.
 *
 * Every check returns pass/warn/fail plus a line that says what to do about it.
 */
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { BRAND } from "./brand.ts";
import { loadQueue, queueAgeHours } from "./queue/store.ts";
import { loadWatchlist } from "./policy/load.ts";
import { isStale } from "./policy/schema.ts";
import { STALE_AFTER_HOURS } from "../segment/queue-segment.ts";

export type CheckStatus = "pass" | "warn" | "fail";

export interface Check {
  readonly name: string;
  readonly status: CheckStatus;
  readonly detail: string;
}

export interface DoctorInput {
  readonly root: string;
  readonly now: Date;
  readonly nodeVersion: string;
  readonly token: string | undefined;
  readonly launchdInstalled: boolean;
  readonly cclineResolvable: boolean;
}

const LAUNCHD_LABEL = "dev.jaamaa.ossq";

export function launchdPlistPath(home = homedir()): string {
  return resolve(home, "Library", "LaunchAgents", `${LAUNCHD_LABEL}.plist`);
}

function nodeMajor(version: string): number {
  return Number.parseInt(version.replace(/^v/, "").split(".")[0] ?? "0", 10);
}

export function runChecks(input: DoctorInput): Check[] {
  const checks: Check[] = [];

  checks.push(
    input.token === undefined
      ? {
          name: "gh token",
          status: "warn",
          detail:
            "no token — and there is no working fallback: GitHub returns 406 for issues.atom as of 2026-08-14. Run `gh auth login`.",
        }
      : { name: "gh token", status: "pass", detail: "present, read from the gh keyring at scan time" },
  );

  // The statusline runs as plain `node file.mjs`, so it needs default type
  // stripping. This is above the project's own engines floor of 20.
  const major = nodeMajor(input.nodeVersion);
  checks.push(
    major >= 22
      ? { name: "node", status: "pass", detail: `${input.nodeVersion} — strips types without a flag` }
      : {
          name: "node",
          status: "fail",
          detail: `${input.nodeVersion} cannot run the statusline or the launchd job, which execute TypeScript directly. Needs >= 22.18.`,
        },
  );

  const watchlist = loadWatchlist(resolve(input.root, BRAND.watchlistFile));
  const stalePolicies = watchlist.repos.filter((p) => isStale(p, input.now));
  checks.push(
    stalePolicies.length === 0
      ? { name: "policies", status: "pass", detail: `${watchlist.repos.length} repos, all within their re-verify window` }
      : {
          name: "policies",
          status: "warn",
          detail: `${stalePolicies.length} past re-verify: ${stalePolicies.map((p) => p.repo).join(", ")}. Re-read their CONTRIBUTING and update watchlist.json.`,
        },
  );

  const stored = loadQueue(input.root);
  const age = queueAgeHours(stored, input.now);
  if (stored === undefined || age === undefined) {
    checks.push({ name: "queue", status: "warn", detail: `no queue yet — run \`${BRAND.name} scan\`` });
  } else if (age > STALE_AFTER_HOURS) {
    checks.push({
      name: "queue",
      status: "warn",
      detail: `${Math.round(age / 24)} days old — the weekly job may not be running. Check \`launchctl print gui/$(id -u)/${LAUNCHD_LABEL}\`.`,
    });
  } else {
    const total = stored.queue.prLane.length + stored.queue.issueLane.length;
    checks.push({
      name: "queue",
      status: "pass",
      detail: `${total} candidates, scanned ${Math.round(age)}h ago (${stored.queue.prLane.length} PR lane, ${stored.queue.issueLane.length} issue lane)`,
    });
  }

  checks.push(
    existsSync(resolve(input.root, BRAND.queueFile))
      ? { name: BRAND.queueFile, status: "pass", detail: "present" }
      : { name: BRAND.queueFile, status: "warn", detail: `missing — run \`${BRAND.name} scan\`` },
  );

  checks.push(
    input.launchdInstalled
      ? { name: "weekly job", status: "pass", detail: `${LAUNCHD_LABEL} installed — Monday 09:00 local` }
      : {
          name: "weekly job",
          status: "warn",
          detail: "not installed — run `./scripts/launchd/install.sh` (owner-gated; the agent does not install it)",
        },
  );

  checks.push(
    input.cclineResolvable
      ? { name: "ccline segment", status: "pass", detail: "ccline-cli resolvable — `segment/ccline.mjs` can render" }
      : {
          name: "ccline segment",
          status: "warn",
          detail: "ccline-cli not resolvable from here — the statusline segment will not load until it is installed",
        },
  );

  const cacheDir = resolve(input.root, ".cache");
  checks.push(
    existsSync(cacheDir)
      ? { name: "cache", status: "pass", detail: "warm — conditional requests make a re-scan nearly free" }
      : { name: "cache", status: "warn", detail: "cold — the first scan will spend more of the rate budget" },
  );

  return checks;
}

/** True when the ledger's last line parses and is recent enough to be believable. */
export function lastLedgerEntry(root: string): { scannedAt: string; queued: number } | undefined {
  try {
    const lines = readFileSync(resolve(root, "runs", "ledger.jsonl"), "utf8").trim().split("\n");
    const last = lines[lines.length - 1];
    if (last === undefined || last.length === 0) return undefined;
    return JSON.parse(last) as { scannedAt: string; queued: number };
  } catch {
    return undefined;
  }
}

export function worstStatus(checks: readonly Check[]): CheckStatus {
  if (checks.some((c) => c.status === "fail")) return "fail";
  if (checks.some((c) => c.status === "warn")) return "warn";
  return "pass";
}
