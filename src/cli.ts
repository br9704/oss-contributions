#!/usr/bin/env node
/**
 * ossq — the CLI surface.
 *
 * Four commands: scan · queue · rules · doctor.
 * The agent's output is a file. There is no command that writes to GitHub, and
 * src/guard.ts makes that structural rather than aspirational.
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Command } from "commander";
import { BRAND } from "./brand.ts";
import { DiskCache } from "./github/cache.ts";
import { GitHubClient, ghToken } from "./github/client.ts";
import { findPolicy, loadWatchlist, repoRoot } from "./policy/load.ts";
import { renderPlaybook, renderRepoRules } from "./policy/playbook.ts";
import { isStale } from "./policy/schema.ts";
import { Style } from "./report/style.ts";
import { writeRunArtifact } from "./scan/artifact.ts";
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
    const client = new GitHubClient({
      token: await ghToken(),
      cache: new DiskCache(resolve(root, ".cache")),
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

    process.stdout.write("\n");
    say(`${style.green(String(result.candidates.length))} candidates from ${result.perRepo.length} repos`);
    say(`linked-PR resolved  ${result.linkedPRChecked} · ${result.contested} contested dropped`);
    if (result.duplicates > 0) say(`duplicates collapsed ${result.duplicates}`);
    say(`requests            ${result.requests.core} core · ${result.requests.search} search`);

    for (const d of result.drift) {
      say(`⚠️  ${d.repo} CONTRIBUTING changed since the last scan — re-verify its policy`);
    }
    if (result.stalePolicies.length > 0) {
      say(`⚠️  policies past their re-verify window: ${result.stalePolicies.join(", ")}`);
    }

    say(`queue rendering lands in Sprint 5 — raw run written to runs/`);
  });

program
  .command("queue")
  .description(`render the current ${BRAND.queueFile}`)
  .action(() => {
    const style = new Style();
    process.stdout.write(`${style.say("queue is not implemented yet — Sprint 5")}\n`);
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
  .description("health of every wired surface: token, rate limit, cache, queue age, segment, schedule")
  .action(() => {
    const style = new Style();
    process.stdout.write(`${style.say("doctor is not implemented yet — Sprint 7")}\n`);
  });

program.parse();
