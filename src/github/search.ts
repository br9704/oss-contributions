/**
 * The search supplement.
 *
 * `search/issues` is the API everyone reaches for first and it is the one that
 * cannot carry a scan. Measured on 2026-08-14: three calls spaced four seconds
 * apart returned HTTP 403 "secondary rate limit", while core REST reported
 * 4997/5000 remaining at the same moment.
 *
 * So this module exists only for questions core REST genuinely cannot answer
 * (cross-repo queries, `no:assignee` at scale), it always runs in the governor's
 * serialised `search` lane, and callers are expected to be able to proceed
 * without it.
 */
import type { GitHubClient } from "./client.ts";

export interface SearchIssueItem {
  readonly number: number;
  readonly title: string;
  readonly html_url: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly comments: number;
  readonly labels: readonly { readonly name: string }[];
  readonly assignee: { readonly login: string } | null;
  readonly pull_request?: unknown;
  readonly repository_url: string;
}

export interface SearchResult {
  readonly total: number;
  readonly items: readonly SearchIssueItem[];
  /** True when the query was throttled or failed and the caller should carry on without it. */
  readonly degraded: boolean;
}

/** Builds the qualifier string. Kept separate so the queries are testable without a network. */
export function buildQuery(parts: {
  repo?: string;
  org?: string;
  labels?: readonly string[];
  maxComments?: number;
  unassignedOnly?: boolean;
}): string {
  const q: string[] = ["is:issue", "is:open"];
  if (parts.repo !== undefined) q.push(`repo:${parts.repo}`);
  if (parts.org !== undefined) q.push(`org:${parts.org}`);
  if (parts.unassignedOnly === true) q.push("no:assignee");
  if (parts.maxComments !== undefined) q.push(`comments:<${parts.maxComments}`);
  // OR-labels have been supported since 2021: label:"a","b"
  if (parts.labels !== undefined && parts.labels.length > 0) {
    q.push(`label:${parts.labels.map((l) => `"${l}"`).join(",")}`);
  }
  return q.join(" ");
}

/**
 * Runs one search. Returns `degraded: true` rather than throwing when GitHub
 * throttles or errors — a supplement that can take down a scan is not a
 * supplement.
 */
export async function searchIssues(client: GitHubClient, query: string, perPage = 30): Promise<SearchResult> {
  const url = `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&per_page=${perPage}&sort=created&order=desc`;

  try {
    const result = await client.get<{ total_count: number; items: SearchIssueItem[] }>(url, "search");
    return {
      total: result.data.total_count,
      items: result.data.items.filter((i) => i.pull_request === undefined),
      degraded: false,
    };
  } catch {
    return { total: 0, items: [], degraded: true };
  }
}
