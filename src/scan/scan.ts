/**
 * The scan.
 *
 * Reads every repo on the watchlist, normalises what it finds, records why
 * everything else was dropped, and writes a raw run artifact. It does not score
 * and it does not decide — that is Sprint 4 and a human, in that order.
 *
 * Request budget, measured in Sprint 2: one page per repo is twelve requests
 * cold and effectively free warm (11/12 came back 304). Linked-PR resolution is
 * the expensive part — one request per issue — so it is bounded explicitly and
 * the unchecked ones stay `undefined` rather than being guessed at.
 */
import { type Candidate, candidateKey, type Exclusion, normalize, type RawIssue } from "../candidate.ts";
import type { GetResult, GitHubClient } from "../github/client.ts";
import { fetchIssuesAtom } from "../github/atom.ts";
import type { RepoPolicy, Watchlist } from "../policy/schema.ts";
import { isStale } from "../policy/schema.ts";
import { firstSeen, type PolicyDrift, recordPolicySha, type RunState } from "./state.ts";

export interface RepoScan {
  readonly repo: string;
  readonly fetched: number;
  readonly kept: number;
  readonly exclusions: readonly Exclusion[];
  readonly degraded: boolean;
  readonly pages: number;
  readonly error?: string;
}

export interface ScanResult {
  readonly startedAt: string;
  readonly finishedAt: string;
  readonly candidates: readonly Candidate[];
  readonly perRepo: readonly RepoScan[];
  readonly drift: readonly PolicyDrift[];
  readonly stalePolicies: readonly string[];
  readonly linkedPRChecked: number;
  /** Candidates dropped because an open PR already references them. */
  readonly contested: number;
  /** Duplicate keys collapsed during dedupe; should be 0. */
  readonly duplicates: number;
  readonly requests: { core: number; search: number };
}

export interface ScanOptions {
  readonly client: GitHubClient;
  readonly watchlist: Watchlist;
  readonly state: RunState;
  readonly now?: () => Date;
  /** How many candidates get their linked-PR status resolved. */
  readonly linkedPRBudget?: number;
  /** Issues per API page. */
  readonly perPage?: number;
  /** Hard cap on pages per repo, so a PR-heavy repo cannot run away. */
  readonly maxPagesPerRepo?: number;
  /** Stop paginating once this many non-PR issues have been seen. */
  readonly targetIssuesPerRepo?: number;
  readonly onProgress?: (line: string) => void;
}

/**
 * Pulls open issues, paginating until there are enough *real* ones.
 *
 * The REST issues endpoint returns pull requests alongside issues and offers no
 * way to exclude them. Measured on the live watchlist: **89 of vercel/ai's first
 * 100 results were pull requests**, and 74 of servers', 70 of mastra's. A single
 * page therefore starves exactly the busiest, most interesting repos — vercel/ai
 * yielded three candidates from a hundred results.
 *
 * So pages are pulled until `targetIssues` non-PR issues have been seen or the
 * page cap is hit. Conditional requests make the extra pages nearly free on a
 * warm cache (Sprint 2: 11 of 12 responses came back 304).
 */
async function fetchRepoIssues(
  client: GitHubClient,
  policy: RepoPolicy,
  perPage: number,
  maxPages: number,
  targetIssues: number,
): Promise<{ issues: RawIssue[]; degraded: boolean; pages: number; error?: string }> {
  try {
    const collected: RawIssue[] = [];
    let url: string | undefined = `repos/${policy.repo}/issues?state=open&sort=created&direction=desc&per_page=${perPage}`;
    let pages = 0;

    while (url !== undefined && pages < maxPages) {
      const result: GetResult<RawIssue[]> = await client.get<RawIssue[]>(url);
      collected.push(...result.data);
      pages += 1;

      const realIssues = collected.filter((i) => i.pull_request === undefined).length;
      if (realIssues >= targetIssues) break;
      url = result.nextUrl;
    }

    return { issues: collected, degraded: false, pages };
  } catch (restError) {
    // The zero-auth fallback. It carries no labels, no assignee and no comment
    // count, so everything it returns is a degraded candidate.
    //
    // As of 2026-08-14 GitHub returns 406 for issues.atom, so in practice this
    // path now yields nothing — see src/github/atom.ts. It reports the reason
    // rather than returning an empty list, because a repo that silently
    // produces zero candidates looks identical to a repo with no open issues.
    const restMessage = (restError as Error).message;
    try {
      const { entries, error } = await fetchIssuesAtom(policy.repo);
      if (entries.length === 0) {
        return {
          issues: [],
          degraded: true,
          pages: 0,
          error: `REST failed (${restMessage.slice(0, 80)}); ${error ?? "atom returned nothing"}`,
        };
      }
      const issues: RawIssue[] = entries.map((e) => ({
        number: e.number,
        title: e.title,
        html_url: e.url,
        created_at: e.updatedAt,
        updated_at: e.updatedAt,
        comments: 0,
        body: null,
        state: "open",
        labels: [],
        assignee: null,
      }));
      return { issues, degraded: true, pages: 1 };
    } catch (atomError) {
      return {
        issues: [],
        degraded: true,
        pages: 0,
        error: `REST failed (${restMessage.slice(0, 80)}); atom failed (${(atomError as Error).message.slice(0, 80)})`,
      };
    }
  }
}

/**
 * Resolves whether an open PR already references each issue, for a bounded
 * shortlist. An issue with a PR against it is contested and is not a candidate.
 */
export async function resolveLinkedPRs(
  client: GitHubClient,
  candidates: readonly Candidate[],
  budget: number,
): Promise<{ resolved: Candidate[]; checked: number }> {
  const resolved: Candidate[] = [];
  let checked = 0;

  for (const candidate of candidates) {
    if (checked >= budget) {
      resolved.push(candidate);
      continue;
    }
    try {
      const events = await client.get<{ event: string; source?: { issue?: { pull_request?: unknown; state?: string } } }[]>(
        `repos/${candidate.repo}/issues/${candidate.number}/timeline?per_page=100`,
      );
      const linked = events.data.some(
        (e) =>
          e.event === "cross-referenced" &&
          e.source?.issue?.pull_request !== undefined &&
          e.source.issue.state === "open",
      );
      checked += 1;
      resolved.push({ ...candidate, hasLinkedPR: linked });
    } catch {
      // Unknown stays unknown. Guessing "no" here would promote a contested
      // issue to the top of the queue, which is the worst failure this tool has.
      resolved.push(candidate);
    }
  }

  return { resolved, checked };
}

/** Reads each repo's CONTRIBUTING SHA and reports any that changed since last run. */
async function checkPolicyDrift(
  client: GitHubClient,
  watchlist: Watchlist,
  state: RunState,
): Promise<PolicyDrift[]> {
  const drift: PolicyDrift[] = [];

  for (const policy of watchlist.repos) {
    try {
      const file = await client.get<{ sha: string }>(`repos/${policy.repo}/contents/CONTRIBUTING.md`);
      const changed = recordPolicySha(state, policy.repo, file.data.sha);
      if (changed !== undefined) drift.push(changed);
    } catch {
      // A repo without a CONTRIBUTING.md, or a transient failure. Neither is drift.
    }
  }

  return drift;
}

export async function scan(opts: ScanOptions): Promise<ScanResult> {
  const { client, watchlist, state } = opts;
  const now = opts.now ?? ((): Date => new Date());
  const perPage = opts.perPage ?? 100;
  const maxPagesPerRepo = opts.maxPagesPerRepo ?? 4;
  const targetIssuesPerRepo = opts.targetIssuesPerRepo ?? 60;
  const linkedPRBudget = opts.linkedPRBudget ?? 40;
  const progress = opts.onProgress ?? ((): void => {});

  const startedAt = now().toISOString();
  const nowIso = startedAt;
  const candidates: Candidate[] = [];
  const perRepo: RepoScan[] = [];

  for (const policy of watchlist.repos) {
    const { issues, degraded, pages, error } = await fetchRepoIssues(
      client,
      policy,
      perPage,
      maxPagesPerRepo,
      targetIssuesPerRepo,
    );
    const exclusions: Exclusion[] = [];
    let kept = 0;

    for (const raw of issues) {
      const key = candidateKey({ repo: policy.repo, number: raw.number });
      const seen = firstSeen(state, key, nowIso);
      const { candidate, exclusion } = normalize(raw, policy, seen);

      if (candidate !== undefined) {
        candidates.push(candidate);
        kept += 1;
      } else if (exclusion !== undefined) {
        exclusions.push(exclusion);
      }
    }

    perRepo.push({
      repo: policy.repo,
      fetched: issues.length,
      kept,
      exclusions,
      degraded,
      pages,
      ...(error !== undefined ? { error } : {}),
    });
    const prs = issues.filter((i) => i.pull_request !== undefined).length;
    progress(
      error !== undefined
        ? `${policy.repo.padEnd(46)} FAILED — ${error}`
        : `${policy.repo.padEnd(46)} ${String(kept).padStart(3)} kept / ${String(issues.length - prs).padStart(3)} issues` +
          ` (${prs} PRs skipped, ${pages}p)${degraded ? " atom fallback" : ""}`,
    );
  }

  // Dedupe by key. The same issue cannot legitimately appear twice, but a
  // pagination overlap or a repo listed twice would silently double it.
  const byKey = new Map<string, Candidate>();
  let duplicates = 0;
  for (const candidate of candidates) {
    const key = candidateKey(candidate);
    if (byKey.has(key)) {
      duplicates += 1;
      continue;
    }
    byKey.set(key, candidate);
  }

  // Newest first: freshness is the strongest cheap signal that an issue is not
  // already contested, so the linked-PR budget is spent where it matters most.
  const ordered = [...byKey.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const { resolved, checked } = await resolveLinkedPRs(client, ordered, linkedPRBudget);

  // An issue with an open PR against it is contested: someone is already on it,
  // and a second attempt is exactly the drive-by behaviour maintainers are
  // closing. Dropped here rather than scored down, and the reason is recorded.
  const contested: Exclusion[] = [];
  const uncontested = resolved.filter((c) => {
    if (c.hasLinkedPR !== true) return true;
    contested.push({ repo: c.repo, number: c.number, reason: "an open PR already references it — contested" });
    return false;
  });

  // Fold the contested exclusions back into their repo's record so the run
  // artifact accounts for every issue that was fetched.
  const perRepoWithContested: RepoScan[] = perRepo.map((r) => {
    const extra = contested.filter((e) => e.repo === r.repo);
    return extra.length === 0
      ? r
      : { ...r, kept: r.kept - extra.length, exclusions: [...r.exclusions, ...extra] };
  });

  const drift = await checkPolicyDrift(client, watchlist, state);
  const stalePolicies = watchlist.repos.filter((p) => isStale(p, now())).map((p) => p.repo);

  state.lastRunAt = nowIso;

  return {
    startedAt,
    finishedAt: now().toISOString(),
    candidates: uncontested,
    perRepo: perRepoWithContested,
    drift,
    stalePolicies,
    linkedPRChecked: checked,
    contested: contested.length,
    duplicates,
    requests: { ...client.governor.requests },
  };
}
