#!/usr/bin/env node
/**
 * ossq — the CLI surface.
 *
 * Four commands: scan · queue · rules · doctor.
 * The agent's output is a file. There is no command that writes to GitHub, and
 * src/guard.ts makes that structural rather than aspirational.
 */
import { Command } from "commander";
import { BRAND } from "./brand.ts";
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
  .action(() => {
    const style = new Style();
    process.stdout.write(`${style.say("rules is not implemented yet — Sprint 1")}\n`);
  });

program
  .command("doctor")
  .description("health of every wired surface: token, rate limit, cache, queue age, segment, schedule")
  .action(() => {
    const style = new Style();
    process.stdout.write(`${style.say("doctor is not implemented yet — Sprint 7")}\n`);
  });

program.parse();
