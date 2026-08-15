#!/usr/bin/env node
/**
 * ossq — the CLI surface.
 *
 * Four commands: scan · queue · rules · doctor.
 * The agent's output is a file. There is no command that writes to GitHub, and
 * src/guard.ts makes that structural rather than aspirational.
 */
import { existsSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { Command } from "commander";
import { BRAND } from "./brand.ts";
import { launchdPlistPath, lastLedgerEntry, runChecks, worstStatus } from "./doctor.ts";
import { DiskCache } from "./github/cache.ts";
import { GitHubClient, ghToken } from "./github/client.ts";
import { findPolicy, loadWatchlist, repoRoot } from "./policy/load.ts";
import { renderPlaybook, renderRepoRules } from "./policy/playbook.ts";
import { isStale } from "./policy/schema.ts";
import { renderTerminal } from "./report/terminal.ts";
import { Style } from "./report/style.ts";
import { appendLedger, loadQueue, queueAgeHours, saveQueue } from "./queue/store.ts";
import { renderQueue } from "./queue/write.ts";
import { rank } from "./score/index.ts";
import { pruneRunArtifacts, writeRunArtifact } from "./scan/artifact.ts";
import { scan } from "./scan/scan.ts";
import { loadState, saveState, statePath } from "./scan/state.ts";

const program = new Command();

program
  .name(BRAND.name)
  .description(`${BRAND.name} — ${BRAND.tagline}`)
  .version("0.1.0")
  .option("--json", "machine-readable output; implies no colour and no staging")
  .option("--no-anim", "print everything instantly (auto-enabled when not a TTY)");

program
  .command("scan")
  .description(`scan the watchlist and write ${BRAND.queueFile}`)
  .option("--quiet", "no notification, no staging — for the weekly launchd run")
  .option("--no-cache", "ignore the local cache and re-fetch")
  .option("--linked-pr-budget <n>", "how many candidates get their linked-PR status resolved", "40")
  .action(async (opts: { quiet?: boolean; cache?: boolean; linkedPrBudget?: string }) => {
    const style = new Style();
    const root = repoRoot();
    const say = (s: string): void => void process.stdout.write(`${style.say(s)}\n`);

    const watchlist = loadWatchlist();
    const state = loadState(statePath(root));
    const cache = new DiskCache(resolve(root, ".cache"));
    const client = new GitHubClient({
      token: await ghToken(),
      cache,
      ...(opts.cache === false ? { cacheMaxAgeMs: 0 } : {}),
    });

    const result = await scan({
      client,
      watchlist,
      state,
      linkedPRBudget: Number(opts.linkedPrBudget ?? "40"),
      ...(opts.quiet === true ? {} : { onProgress: say }),
    });

    saveState(statePath(root), state);
    writeRunArtifact(root, result);

    // The weekly job runs unattended, so nothing here is allowed to grow
    // without bound. Both prunes are fail-soft and run after the artifact is
    // safely on disk.
    const prunedRuns = pruneRunArtifacts(root);
    const prunedCache = cache.prune();

    const now = new Date();
    const queue = rank({ candidates: result.candidates, watchlist, now });
    const meta = {
      scannedAt: result.startedAt,
      consideredCount: queue.consideredCount,
      repoCount: result.perRepo.length,
      drift: result.drift.map((d) => ({ repo: d.repo })),
      stalePolicies: result.stalePolicies,
    };

    writeFileSync(resolve(root, BRAND.queueFile), renderQueue(queue, meta), "utf8");
    saveQueue(root, { meta, queue });
    appendLedger(root, {
      scannedAt: result.startedAt,
      considered: queue.consideredCount,
      queued: queue.prLane.length + queue.issueLane.length,
      prLane: queue.prLane.length,
      issueLane: queue.issueLane.length,
      contested: result.contested,
      requests: result.requests.core + result.requests.search,
    });

    if (opts.quiet !== true) {
      process.stdout.write(renderTerminal(queue, { ...meta, queueAgeHours: 0 }, style));
      say(`linked-PR resolved  ${result.linkedPRChecked} · ${result.contested} contested dropped`);
      if (result.duplicates > 0) say(`duplicates collapsed ${result.duplicates}`);
      say(`requests            ${result.requests.core} core · ${result.requests.search} search`);
      if (prunedRuns.length > 0 || prunedCache > 0) {
        say(`pruned              ${prunedRuns.length} run artifacts · ${prunedCache} cache entries`);
      }
      say(`wrote ${BRAND.queueFile}`);
    }
  });

program
  .command("queue")
  .description(`render the current ${BRAND.queueFile}`)
  .option("--json", "emit the stored queue as JSON")
  .action((opts: { json?: boolean }) => {
    const style = new Style();
    const root = repoRoot();
    const stored = loadQueue(root);

    if (stored === undefined) {
      process.stderr.write(`${style.say(`no queue yet — run \`${BRAND.name} scan\``)}\n`);
      process.exitCode = 1;
      return;
    }

    if (opts.json === true) {
      process.stdout.write(`${JSON.stringify(stored, null, 2)}\n`);
      return;
    }

    const age = queueAgeHours(stored, new Date());
    process.stdout.write(
      renderTerminal(stored.queue, { ...stored.meta, queueAgeHours: age }, style),
    );
  });

program
  .command("rules")
  .description("print the contribution rules for a repo, or the whole playbook")
  .option("--repo <owner/name>", "one repo instead of the whole watchlist")
  .option("--write", `regenerate ${BRAND.playbookFile} from ${BRAND.watchlistFile}`)
  .action((opts: { repo?: string; write?: boolean }) => {
    const style = new Style();
    const watchlist = loadWatchlist();
    const now = new Date();

    if (opts.repo !== undefined) {
      const policy = findPolicy(watchlist, opts.repo);
      if (policy === undefined) {
        process.stderr.write(`${style.say(`${opts.repo} is not on the watchlist`)}\n`);
        process.exitCode = 1;
        return;
      }
      process.stdout.write(renderRepoRules(policy));
      return;
    }

    const markdown = renderPlaybook(watchlist);

    if (opts.write === true) {
      const path = resolve(repoRoot(), BRAND.playbookFile);
      writeFileSync(path, markdown, "utf8");
      const stale = watchlist.repos.filter((p) => isStale(p, now));
      process.stdout.write(`${style.say(`wrote ${BRAND.playbookFile} — ${style.green(String(watchlist.repos.length))} repos`)}\n`);
      if (stale.length > 0) {
        process.stdout.write(
          `${style.say(`${stale.length} policies are stale and need re-verifying: ${stale.map((p) => p.repo).join(", ")}`)}\n`,
        );
      }
      return;
    }

    process.stdout.write(markdown);
  });

program
  .command("doctor")
  .description("health of every wired surface: token, node, policies, queue, schedule, segment, cache")
  .action(async () => {
    const style = new Style();
    const root = repoRoot();

    let cclineResolvable = true;
    try {
      createRequire(import.meta.url).resolve("ccline-cli/segments");
    } catch {
      cclineResolvable = false;
    }

    const checks = runChecks({
      root,
      now: new Date(),
      nodeVersion: process.version,
      token: await ghToken(),
      launchdInstalled: existsSync(launchdPlistPath()),
      cclineResolvable,
    });

    process.stdout.write("\n");
    for (const check of checks) {
      const mark =
        check.status === "pass" ? style.green("ok  ") : check.status === "warn" ? "warn" : "FAIL";
      process.stdout.write(`  ${mark}  ${check.name.padEnd(16)} ${check.detail}\n`);
    }

    const last = lastLedgerEntry(root);
    if (last !== undefined) {
      process.stdout.write(
        `\n${style.say(`last scan ${last.scannedAt.slice(0, 16).replace("T", " ")} queued ${last.queued}`)}\n`,
      );
    }

    const worst = worstStatus(checks);
    process.stdout.write(`${style.say(worst === "pass" ? style.green("all surfaces wired") : `${worst}s above`)}\n`);
    // A warn is information, not an error: a fresh clone legitimately has no
    // queue and no launchd job. Only a fail is a broken machine.
    process.exitCode = worst === "fail" ? 1 : 0;
  });

program.parse();
