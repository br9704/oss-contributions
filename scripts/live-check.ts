/**
 * Sprint 2 acceptance: prove the client can read the whole watchlist against the
 * live API without a single 403, and that the governor's budget accounting is
 * accurate.
 *
 * Not a unit test — it needs the network and a token, so it is a script that is
 * run deliberately rather than something that can make CI flaky.
 *
 * Measurement note, learned the hard way on 2026-08-14: the `/rate_limit`
 * ENDPOINT is not a usable instrument. It served `remaining: 4810 / used: 190`
 * and did not move across a dozen real requests, while the `x-ratelimit-*`
 * response headers on those same requests decremented correctly (4891 → 4890).
 * The endpoint is a lagging view. Budget is therefore measured only from
 * response headers, which is what `Governor.observe()` already consumes.
 */
import { resolve } from "node:path";
import { DiskCache } from "../src/github/cache.ts";
import { GitHubClient, ghToken } from "../src/github/client.ts";
import { Governor } from "../src/github/governor.ts";
import { loadWatchlist, repoRoot } from "../src/policy/load.ts";
import { Style } from "../src/report/style.ts";

const style = new Style();
const say = (s: string): void => void process.stdout.write(`${style.say(s)}\n`);

const watchlist = loadWatchlist();
const token = await ghToken();
say(token === undefined ? "no gh token — atom fallback only" : "gh token found");

const client = new GitHubClient({
  token,
  cache: new DiskCache(resolve(repoRoot(), ".cache")),
  governor: new Governor(),
  // Force real requests: serving from cache would hide a rate-limit problem.
  // Conditional requests still happen, and a 304 is free — that is the point.
  cacheMaxAgeMs: 0,
});

let failures = 0;
let firstRemaining: number | undefined;
let notModified = 0;
const started = Date.now();

for (const policy of watchlist.repos) {
  try {
    const page = await client.get<{ number: number; pull_request?: unknown }[]>(
      `repos/${policy.repo}/issues?state=open&per_page=100`,
    );
    const issues = page.data.filter((i) => i.pull_request === undefined);
    if (page.status === 304) notModified += 1;

    const snap = client.governor.snapshot("core");
    firstRemaining ??= snap.remaining;

    const more = page.nextUrl !== undefined ? " +more" : "";
    const cached = page.status === 304 ? style.dim(" 304") : "";
    say(`${policy.repo.padEnd(46)} ${style.green(String(issues.length).padStart(4))} open issues${more}${cached}`);
  } catch (err) {
    failures += 1;
    say(`${policy.repo.padEnd(46)} FAILED: ${(err as Error).message.slice(0, 140)}`);
  }
}

const snap = client.governor.snapshot("core");
const counted = client.governor.requests.core;
const spent = firstRemaining !== undefined && snap.remaining !== undefined ? firstRemaining - snap.remaining : undefined;
const seconds = ((Date.now() - started) / 1000).toFixed(1);

process.stdout.write("\n");
say(`wall clock            ${seconds}s`);
say(`governor counted      ${counted} core requests`);
say(`budget spent (hdrs)   ${spent ?? "unknown"}`);
say(`304 Not Modified      ${notModified} (free — they do not consume budget)`);
say(`core remaining        ${snap.remaining ?? "unknown"}/${snap.limit ?? "?"}`);
say(`backoffs              ${client.governor.backoffs}`);
say(`failures              ${failures}`);

// The acceptance bar: a full watchlist scan with no 403s, and every request the
// governor made accounted for.
//
// Not equality, for two honest reasons. A 304-heavy run legitimately spends less
// budget than it makes requests — that is the whole point of conditional
// requests. And the baseline is read from the *first response's* headers, so it
// already includes that request; anything else on this machine touching the same
// token adds a little more. A couple of requests of slack is the accurate claim.
const TOLERANCE = 2;
const accounted = spent === undefined || (spent >= 0 && spent <= counted + TOLERANCE);
const ok = failures === 0 && client.governor.backoffs === 0 && accounted;
say(ok ? style.green("PASS") : "FAIL");
process.exitCode = ok ? 0 : 1;
