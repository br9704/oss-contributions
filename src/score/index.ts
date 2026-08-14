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
  /** Most entries any single repo may occupy in a lane. */
  readonly perRepoCap?: number;
}

/**
 * Takes the best `cap` entries, letting no single repo occupy more than
 * `perRepoCap` of them.
 *
 * Without this the queue collapses onto one repo: signals are largely
 * repo-level, so every candidate in the strongest repo ties, and alphabetical
 * tie-breaking hands it every slot. The first real run produced a PR lane that
 * was 7 of 7 from `modelcontextprotocol/servers`. A queue offering one repo is
 * not a queue — the point is a choice across the ecosystem.
 */
export function diversify(
  sorted: readonly ScoredCandidate[],
  cap: number,
  perRepoCap: number,
): ScoredCandidate[] {
  const taken: ScoredCandidate[] = [];
  const perRepo = new Map<string, number>();
  const overflow: ScoredCandidate[] = [];

  for (const scored of sorted) {
    if (taken.length >= cap) break;
    const used = perRepo.get(scored.candidate.repo) ?? 0;
    if (used >= perRepoCap) {
      overflow.push(scored);
      continue;
    }
    perRepo.set(scored.candidate.repo, used + 1);
    taken.push(scored);
  }

  // If diversity could not fill the lane — few repos have candidates — fall back
  // to the best remaining rather than returning a short queue.
  for (const scored of overflow) {
    if (taken.length >= cap) break;
    taken.push(scored);
  }

  return taken;
}

export function rank(opts: RankOptions): RankedQueue {
  const { candidates, watchlist, now } = opts;
  const cap = opts.cap ?? 10;
  const issueLaneFloor = opts.issueLaneFloor ?? 3;
  const perRepoCap = opts.perRepoCap ?? 2;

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

  const prLane = diversify(prPool, prSlots, perRepoCap);
  // Any slots the PR lane could not fill go back to the issue lane.
  const issueLane = diversify(issuePool, Math.max(issueSlots, cap - prLane.length), perRepoCap);

  return { prLane, issueLane, consideredCount: scored.length, cap };
}
