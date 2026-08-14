/**
 * The Candidate shape — CONTRACT.
 *
 * One normalised record per open issue that survived filtering, carrying enough
 * for the scorer to rank it and for a human to decide without opening the tab.
 */
import type { Lane, RepoPolicy } from "./policy/schema.ts";

export interface Candidate {
  readonly repo: string;
  readonly number: number;
  readonly title: string;
  readonly url: string;
  /** ISO timestamps, straight from the API */
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly comments: number;
  readonly reactions: number;
  readonly labels: readonly string[];
  /** Which lane this repo's rules put the work in. */
  readonly lane: Lane;
  /**
   * Whether an open PR already references this issue. `undefined` means not
   * checked — resolving it costs one request per issue, so it is only resolved
   * for a bounded shortlist. Never conflate "unknown" with "no".
   */
  readonly hasLinkedPR: boolean | undefined;
  readonly bodyExcerpt: string;
  /** The issue describes how to reproduce it — the curl rule's precondition. */
  readonly reproPresent: boolean;
  /** First run in which this issue appeared, so "fresh" means fresh to the queue. */
  readonly firstSeenAt: string;
  /** Bruno runs this tool; his own reports here are first-hand. */
  readonly personalUse: boolean;
}

/** Why a fetched issue did not become a candidate. Logged, never silent. */
export interface Exclusion {
  readonly repo: string;
  readonly number: number;
  readonly reason: string;
}

/** The raw shape we consume from the REST issues endpoint. */
export interface RawIssue {
  readonly number: number;
  readonly title: string;
  readonly html_url: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly comments: number;
  readonly body: string | null;
  readonly state: string;
  readonly labels: readonly ({ readonly name?: string } | string)[];
  readonly assignee: { readonly login: string } | null;
  readonly assignees?: readonly { readonly login: string }[];
  readonly reactions?: { readonly total_count?: number };
  readonly pull_request?: unknown;
  readonly draft?: boolean;
}

export function labelNames(raw: RawIssue): string[] {
  return raw.labels
    .map((l) => (typeof l === "string" ? l : l.name))
    .filter((n): n is string => typeof n === "string");
}

/**
 * Reproduction heuristics.
 *
 * The curl rule — never submit a fix you have not reproduced — makes "does this
 * issue tell me how to reproduce it?" the single most useful cheap signal. This
 * is deliberately generous: a false positive costs a human ten seconds, while a
 * false negative buries a good issue.
 */
const REPRO_PHRASES = [
  "steps to reproduce",
  "to reproduce",
  "reproduction",
  "repro:",
  "minimal repro",
  "expected behavior",
  "expected behaviour",
  "actual behavior",
  "actual behaviour",
  "stack trace",
  "traceback",
];

export function detectRepro(body: string | null): boolean {
  if (body === null || body.length === 0) return false;
  const lower = body.toLowerCase();
  if (REPRO_PHRASES.some((p) => lower.includes(p))) return true;
  // A fenced code block is usually either a repro or the error it produced.
  const fences = (body.match(/```/g) ?? []).length;
  return fences >= 2;
}

/** Collapses whitespace and trims to something readable in a markdown table row. */
export function excerpt(body: string | null, max = 240): string {
  if (body === null) return "";
  const flat = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`;
}

export interface NormalizeResult {
  readonly candidate: Candidate | undefined;
  readonly exclusion: Exclusion | undefined;
}

/**
 * Applies the fetch-time filters and normalises what survives.
 *
 * Every rejection produces a reason. A scanner that silently drops things is a
 * scanner nobody can debug when it returns an empty queue.
 */
export function normalize(
  raw: RawIssue,
  policy: RepoPolicy,
  firstSeenAt: string,
): NormalizeResult {
  const exclude = (reason: string): NormalizeResult => ({
    candidate: undefined,
    exclusion: { repo: policy.repo, number: raw.number, reason },
  });

  // The issues endpoint returns pull requests too. They are not candidates.
  if (raw.pull_request !== undefined) return exclude("is a pull request");
  if (raw.state !== "open") return exclude(`state is ${raw.state}`);

  const assignees = raw.assignees ?? [];
  if (raw.assignee !== null || assignees.length > 0) {
    return exclude("already assigned — someone is on it");
  }

  const labels = labelNames(raw);
  const lower = labels.map((l) => l.toLowerCase());

  for (const rule of policy.labelRules) {
    if (rule.action === "avoid" && lower.includes(rule.label.toLowerCase())) {
      return exclude(`labelled \`${rule.label}\` — ${rule.meaning}`);
    }
  }

  return {
    exclusion: undefined,
    candidate: {
      repo: policy.repo,
      number: raw.number,
      title: raw.title,
      url: raw.html_url,
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
      comments: raw.comments,
      reactions: raw.reactions?.total_count ?? 0,
      labels,
      lane: policy.lane,
      hasLinkedPR: undefined,
      bodyExcerpt: excerpt(raw.body),
      reproPresent: detectRepro(raw.body),
      firstSeenAt,
      personalUse: policy.personalUse,
    },
  };
}

export function candidateKey(c: Pick<Candidate, "repo" | "number">): string {
  return `${c.repo}#${c.number}`;
}
