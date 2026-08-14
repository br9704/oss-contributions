/**
 * ContributionPolicy — CONTRACT.
 *
 * Getting a repo's rules wrong is what gets a contribution closed on sight, so a
 * repo's policy is a typed, sourced, dated record — never a paragraph someone
 * remembers. `PLAYBOOK.md` is generated from this, so the docs cannot drift from
 * what the scanner actually does.
 */

/** Where a contribution to this repo can land. */
export type Lane =
  /** an outsider's PR can merge */
  | "pr"
  /** the contribution IS the issue; PRs are unwelcome or maintainer-only */
  | "issue"
  /** either, depending on the issue's labels */
  | "both";

export type PrPolicy =
  /** open a PR directly */
  | "open"
  /** an issue must exist and be linked first */
  | "issue-first"
  /** an issue must exist AND a maintainer must assign you before you write code */
  | "assignment-gated"
  /** only repo maintainers open PRs here */
  | "maintainers-only";

export type ClaimComments =
  /** "can I work on this?" comments are explicitly unwelcome */
  | "forbidden"
  /** commenting to request assignment is the documented path */
  | "expected"
  /** no PR lane, so the question doesn't arise */
  | "n/a";

export type Disclosure =
  /** nothing stated */
  | "none"
  /** AI assistance must be disclosed or the contribution is closed */
  | "required"
  /** kernel/LLVM-style `Assisted-by:` trailer */
  | "assisted-by";

export type LabelAction =
  /** issues with this label are what we're looking for */
  | "target"
  /** never touch an issue with this label */
  | "avoid"
  /** this label lifts the repo's normal PR gate */
  | "skips-gate";

export interface LabelRule {
  readonly label: string;
  readonly meaning: string;
  readonly action: LabelAction;
}

export interface RepoPolicy {
  /** `owner/name`, exactly as GitHub spells it */
  readonly repo: string;
  /** 1 = MCP-ecosystem identity · 2 = stack fit · 3 = tutorial repos */
  readonly tier: 1 | 2 | 3;
  /** free-form stack tags used by the scorer: ts, react, python, mcp, … */
  readonly stack: readonly string[];
  readonly lane: Lane;
  readonly prPolicy: PrPolicy;
  readonly claimComments: ClaimComments;
  readonly disclosure: Disclosure;
  /** Bruno actually runs this tool — his highest-quality bug-discovery surface */
  readonly personalUse: boolean;
  /** the one line to remember about this repo */
  readonly headline: string;
  /** verbatim from CONTRIBUTING, so the rule can be checked rather than trusted */
  readonly quote?: string;
  /** when `prPolicy` can legitimately be skipped */
  readonly skipIssueFirstWhen?: string;
  /** conditions that get a PR closed automatically */
  readonly autoCloseTriggers: readonly string[];
  readonly labelRules: readonly LabelRule[];
  /** labels every issue here must carry (inspector: v1 / v2) */
  readonly versionLabels?: readonly string[];
  /** the project credits issue authors on the resulting fix (vercel/ai) */
  readonly creditsIssueAuthor?: boolean;
  /** a Contributor License Agreement must be accepted */
  readonly cla?: boolean;
  readonly notes: readonly string[];
  readonly sourceUrl: string;
  /** ISO date (YYYY-MM-DD) this policy was read from the source */
  readonly verifiedAt: string;
  /** re-verify after this many days; these files move */
  readonly staleAfterDays: number;
}

/** A repo deliberately kept off the watchlist, with the reason preserved. */
export interface Exclusion {
  readonly repo: string;
  readonly reason: string;
  readonly verifiedAt: string;
}

export interface Watchlist {
  readonly version: 1;
  readonly repos: readonly RepoPolicy[];
  readonly exclusions: readonly Exclusion[];
}

const LANES: readonly string[] = ["pr", "issue", "both"];
const PR_POLICIES: readonly string[] = ["open", "issue-first", "assignment-gated", "maintainers-only"];
const CLAIM_COMMENTS: readonly string[] = ["forbidden", "expected", "n/a"];
const DISCLOSURES: readonly string[] = ["none", "required", "assisted-by"];
const LABEL_ACTIONS: readonly string[] = ["target", "avoid", "skips-gate"];

const REPO_RE = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** An exclusion reason shorter than this isn't a reason, it's a shrug. */
export const MIN_EXCLUSION_REASON = 40;

export class PolicyValidationError extends Error {
  // Declared explicitly rather than as a parameter property: Node's
  // --experimental-strip-types is strip-only and rejects parameter properties.
  readonly problems: readonly string[];

  constructor(problems: readonly string[]) {
    super(`watchlist is invalid:\n  - ${problems.join("\n  - ")}`);
    this.name = "PolicyValidationError";
    this.problems = problems;
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

/**
 * Validates a parsed watchlist. Hand-rolled rather than zod: one runtime dep is
 * the budget, and every rule here is one the tests can state directly.
 */
export function validateWatchlist(input: unknown): Watchlist {
  const problems: string[] = [];

  if (!isRecord(input)) throw new PolicyValidationError(["watchlist must be an object"]);
  if (input["version"] !== 1) problems.push(`version must be 1, got ${JSON.stringify(input["version"])}`);
  if (!Array.isArray(input["repos"])) problems.push("repos must be an array");
  if (!Array.isArray(input["exclusions"])) problems.push("exclusions must be an array");
  if (problems.length > 0) throw new PolicyValidationError(problems);

  const repos = input["repos"] as unknown[];
  const seen = new Set<string>();

  repos.forEach((raw, i) => {
    const at = (field: string): string => `repos[${i}].${field}`;
    if (!isRecord(raw)) {
      problems.push(`repos[${i}] must be an object`);
      return;
    }

    const repo = raw["repo"];
    if (typeof repo !== "string" || !REPO_RE.test(repo)) {
      problems.push(`${at("repo")} must be "owner/name", got ${JSON.stringify(repo)}`);
    } else if (seen.has(repo)) {
      problems.push(`${at("repo")} duplicates an earlier entry: ${repo}`);
    } else {
      seen.add(repo);
    }

    if (raw["tier"] !== 1 && raw["tier"] !== 2 && raw["tier"] !== 3) {
      problems.push(`${at("tier")} must be 1, 2 or 3`);
    }
    if (!isStringArray(raw["stack"]) || raw["stack"].length === 0) {
      problems.push(`${at("stack")} must be a non-empty string array`);
    }
    if (!LANES.includes(raw["lane"] as string)) {
      problems.push(`${at("lane")} must be one of ${LANES.join(" | ")}`);
    }
    if (!PR_POLICIES.includes(raw["prPolicy"] as string)) {
      problems.push(`${at("prPolicy")} must be one of ${PR_POLICIES.join(" | ")}`);
    }
    if (!CLAIM_COMMENTS.includes(raw["claimComments"] as string)) {
      problems.push(`${at("claimComments")} must be one of ${CLAIM_COMMENTS.join(" | ")}`);
    }
    if (!DISCLOSURES.includes(raw["disclosure"] as string)) {
      problems.push(`${at("disclosure")} must be one of ${DISCLOSURES.join(" | ")}`);
    }
    if (typeof raw["personalUse"] !== "boolean") {
      problems.push(`${at("personalUse")} must be a boolean`);
    }
    if (typeof raw["headline"] !== "string" || raw["headline"].length === 0) {
      problems.push(`${at("headline")} must be a non-empty string`);
    }
    if (!isStringArray(raw["autoCloseTriggers"])) {
      problems.push(`${at("autoCloseTriggers")} must be a string array`);
    }
    if (!isStringArray(raw["notes"])) {
      problems.push(`${at("notes")} must be a string array`);
    }

    const labelRules = raw["labelRules"];
    if (!Array.isArray(labelRules)) {
      problems.push(`${at("labelRules")} must be an array`);
    } else {
      labelRules.forEach((lr, j) => {
        if (!isRecord(lr) || typeof lr["label"] !== "string" || typeof lr["meaning"] !== "string") {
          problems.push(`${at(`labelRules[${j}]`)} needs a string label and meaning`);
        } else if (!LABEL_ACTIONS.includes(lr["action"] as string)) {
          problems.push(`${at(`labelRules[${j}]`)}.action must be one of ${LABEL_ACTIONS.join(" | ")}`);
        }
      });
    }

    // A sourced, dated claim or it isn't a policy — this is the rule the whole
    // file exists to enforce.
    const sourceUrl = raw["sourceUrl"];
    if (typeof sourceUrl !== "string" || !sourceUrl.startsWith("https://")) {
      problems.push(`${at("sourceUrl")} must be an https URL`);
    }
    if (typeof raw["verifiedAt"] !== "string" || !ISO_DATE_RE.test(raw["verifiedAt"])) {
      problems.push(`${at("verifiedAt")} must be an ISO date (YYYY-MM-DD)`);
    }
    if (typeof raw["staleAfterDays"] !== "number" || raw["staleAfterDays"] <= 0) {
      problems.push(`${at("staleAfterDays")} must be a positive number`);
    }

    // maintainers-only means there is no PR lane at all; the two must agree.
    if (raw["prPolicy"] === "maintainers-only" && raw["lane"] === "pr") {
      problems.push(`${at("lane")} cannot be "pr" when prPolicy is "maintainers-only"`);
    }
    if (raw["prPolicy"] === "maintainers-only" && raw["claimComments"] !== "n/a") {
      problems.push(`${at("claimComments")} must be "n/a" when prPolicy is "maintainers-only"`);
    }
  });

  (input["exclusions"] as unknown[]).forEach((raw: unknown, i: number) => {
    if (!isRecord(raw)) {
      problems.push(`exclusions[${i}] must be an object`);
      return;
    }
    if (typeof raw["repo"] !== "string" || !REPO_RE.test(raw["repo"])) {
      problems.push(`exclusions[${i}].repo must be "owner/name"`);
    }
    // Length floor, not just non-empty: an exclusion nobody can justify later gets
    // quietly re-added by the next person who sees the star count.
    if (typeof raw["reason"] !== "string" || raw["reason"].length < MIN_EXCLUSION_REASON) {
      problems.push(
        `exclusions[${i}].reason must explain why in at least ${MIN_EXCLUSION_REASON} characters — an undocumented exclusion is a trap`,
      );
    }
    if (typeof raw["verifiedAt"] !== "string" || !ISO_DATE_RE.test(raw["verifiedAt"])) {
      problems.push(`exclusions[${i}].verifiedAt must be an ISO date (YYYY-MM-DD)`);
    }
  });

  if (problems.length > 0) throw new PolicyValidationError(problems);
  return input as unknown as Watchlist;
}

/** Days since a policy was last read from source. */
export function policyAgeDays(policy: RepoPolicy, now: Date): number {
  const verified = Date.parse(`${policy.verifiedAt}T00:00:00Z`);
  return Math.floor((now.getTime() - verified) / 86_400_000);
}

export function isStale(policy: RepoPolicy, now: Date): boolean {
  return policyAgeDays(policy, now) > policy.staleAfterDays;
}
