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
import { findPolicy, loadWatchlist, repoRoot } from "./policy/load.ts";
import { renderPlaybook, renderRepoRules } from "./policy/playbook.ts";
import { isStale } from "./policy/schema.ts";
import { Style } from "./report/style.ts";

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
  .action(() => {
    const style = new Style();
    process.stdout.write(`${style.say("scan is not implemented yet — Sprint 3")}\n`);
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
