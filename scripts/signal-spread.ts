/**
 * Measures how much each scoring signal actually discriminates, across the whole
 * candidate pool rather than the queue.
 *
 * Measuring on the queue is measuring after selection: the top ten all score
 * high, so every signal looks saturated. Run against the pool, this is what
 * caught two dead signals in Sprint 8 — `comments < 3` awarding full marks to
 * 81% of 603 candidates, and an MCP keyword list containing "tool" and "prompt".
 *
 *   node --experimental-strip-types scripts/signal-spread.ts
 */
import { loadWatchlist, repoRoot } from "../src/policy/load.ts";
import { rank, scoreCandidate, computeRepoStats } from "../src/score/index.ts";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const root = repoRoot();
const runs = readdirSync(resolve(root, "runs")).filter((f) => f.startsWith("2026-")).sort();
const latest = runs[runs.length - 1]!;
const result = JSON.parse(readFileSync(resolve(root, "runs", latest), "utf8"));
const watchlist = loadWatchlist();
const now = new Date();

const byRepo = new Map<string, any[]>();
for (const c of result.candidates) {
  const l = byRepo.get(c.repo) ?? [];
  l.push(c);
  byRepo.set(c.repo, l);
}

const scored: any[] = [];
for (const policy of watchlist.repos) {
  const forRepo = byRepo.get(policy.repo) ?? [];
  const stats = computeRepoStats(forRepo);
  for (const c of forRepo) scored.push(scoreCandidate(c, { now, policy, stats }));
}

console.log(`pool: ${scored.length} candidates`);
const dist: Record<string, Record<number, number>> = {};
for (const s of scored) {
  for (const sig of s.signals) {
    dist[sig.name] ??= {};
    dist[sig.name]![sig.points] = (dist[sig.name]![sig.points] ?? 0) + 1;
  }
}
for (const [name, buckets] of Object.entries(dist)) {
  const entries = Object.entries(buckets).sort((a, b) => Number(a[0]) - Number(b[0]));
  const total = entries.reduce((n, [, v]) => n + v, 0);
  const top = entries.sort((a, b) => b[1] - a[1])[0]!;
  const share = ((top[1] / total) * 100).toFixed(0);
  console.log(`  ${name.padEnd(8)} ${entries.length} distinct values · most common ${top[0]}pts = ${share}% of pool`);
}
const scores = scored.map((s) => s.score).sort((a, b) => a - b);
const pct = (p: number) => scores[Math.floor(scores.length * p)];
console.log(`score spread: min ${scores[0]} p25 ${pct(0.25)} p50 ${pct(0.5)} p75 ${pct(0.75)} max ${scores[scores.length-1]}`);
