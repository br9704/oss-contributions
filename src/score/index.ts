/**
 * Composes the signals into a ranked queue.
 *
 * Two rules the brief makes non-negotiable, enforced here rather than left to
 * judgement:
 *
 *   1. **The cap is real.** Low volume is the point — volume is the spam signal.
 *      If more candidates qualify, the queue shows fewer, better ones.
 *   2. **Both lanes get represented.** A pure score ranking would let the PR
 *      lane crowd out the issue lane entirely, which would quietly undo the
 *      dual-lane decision. Each lane is filled from its own ranking.
 */
import type { Candidate } from "../candidate.ts";
import type { RepoPolicy, Watchlist } from "../policy/schema.ts";
import { type RepoStats, SCORERS, type ScoreContext, type Signal } from "./signals.ts";

export interface ScoredCandidate {
  readonly candidate: Candidate;
  readonly score: number;
  readonly signals: readonly Signal[];
  readonly policy: RepoPolicy;
}

export interface RankedQueue {
  readonly prLane: readonly ScoredCandidate[];
  readonly issueLane: readonly ScoredCandidate[];
  readonly consideredCount: number;
  readonly cap: number;
}

export function computeRepoStats(candidates: readonly Candidate[]): RepoStats {
  if (candidates.length === 0) return { engagementRate: 0, sampleSize: 0 };
  const withComments = candidates.filter((c) => c.comments > 0).length;
  return { engagementRate: withComments / candidates.length, sampleSize: candidates.length };
}

export function scoreCandidate(candidate: Candidate, ctx: ScoreContext): ScoredCandidate {
  const signals = SCORERS.map((scorer) => scorer(candidate, ctx));
  const score = signals.reduce((sum, s) => sum + s.points, 0);
  return { candidate, score, signals, policy: ctx.policy };
}

export interface RankOptions {
  readonly candidates: readonly Candidate[];
  readonly watchlist: Watchlist;
  readonly now: Date;
  /** Total queue size. The brief's discipline: 1–2 contributions a month, so this stays small. */
  readonly cap?: number;
  /** Minimum slots reserved for the issue lane, so it cannot be crowded out. */
  readonly issueLaneFloor?: number;
}

export function rank(opts: RankOptions): RankedQueue {
  const { candidates, watchlist, now } = opts;
  const cap = opts.cap ?? 10;
  const issueLaneFloor = opts.issueLaneFloor ?? 3;

  const byRepo = new Map<string, Candidate[]>();
  for (const c of candidates) {
    const list = byRepo.get(c.repo);
    if (list === undefined) byRepo.set(c.repo, [c]);
    else list.push(c);
  }

  const scored: ScoredCandidate[] = [];
  for (const policy of watchlist.repos) {
    const forRepo = byRepo.get(policy.repo) ?? [];
    const stats = computeRepoStats(forRepo);
    for (const candidate of forRepo) {
      scored.push(scoreCandidate(candidate, { now, policy, stats }));
    }
  }

  // Deterministic: ties break on repo then issue number, never on input order.
  const byScore = (a: ScoredCandidate, b: ScoredCandidate): number =>
    b.score - a.score ||
    a.candidate.repo.localeCompare(b.candidate.repo) ||
    a.candidate.number - b.candidate.number;

  const prPool = scored.filter((s) => s.policy.lane === "pr" || s.policy.lane === "both").sort(byScore);
  const issuePool = scored.filter((s) => s.policy.lane === "issue").sort(byScore);

  const issueSlots = Math.min(issueLaneFloor, issuePool.length);
  const prSlots = Math.max(0, cap - issueSlots);

  const prLane = prPool.slice(0, prSlots);
  // Any slots the PR lane could not fill go back to the issue lane.
  const issueLane = issuePool.slice(0, Math.max(issueSlots, cap - prLane.length));

  return { prLane, issueLane, consideredCount: scored.length, cap };
}
