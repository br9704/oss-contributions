/**
 * Scoring signals. One function per signal, each returning its points *and the
 * reason it awarded them*.
 *
 * The `why` is not decoration. A queue that hands back a number nobody can argue
 * with is a queue nobody trusts, and the whole tool is a recommendation to a
 * human who then has to justify their pick to a maintainer. Every point is
 * traceable to a sentence.
 *
 * Ranking is by *fit*, never by ease. The easiest issue in the queue is usually
 * a typo fix, which is precisely the star-farming pattern the brief bans.
 */
import type { Candidate } from "../candidate.ts";
import type { RepoPolicy } from "../policy/schema.ts";

export interface Signal {
  readonly name: string;
  readonly points: number;
  readonly why: string;
}

/** Repo-level statistics derived from the scan, so no extra requests are needed. */
export interface RepoStats {
  /**
   * Fraction of this repo's fetched open issues carrying at least one comment.
   *
   * A proxy for "do maintainers engage here", computed from data the scan
   * already holds. Its limitation is stated plainly: comments include
   * non-maintainer noise, so a repo with a chatty community and absent
   * maintainers scores higher than it deserves. It is a tiebreaker, not a
   * verdict, and it is weighted accordingly.
   */
  readonly engagementRate: number;
  readonly sampleSize: number;
}

export interface ScoreContext {
  readonly now: Date;
  readonly policy: RepoPolicy;
  readonly stats: RepoStats;
}

/**
 * Weights live in one place so Sprint 8 can tune them against real output
 * rather than hunting through modules.
 */
export const WEIGHTS = {
  stackMatch: 30,
  laneFit: 25,
  freshness: 20,
  uncontested: 15,
  repro: 12,
  personalUse: 18,
  engagement: 8,
  gateOpen: 10,
} as const;

/**
 * Protocol vocabulary specific enough to mean something.
 *
 * The first version included "tool", "prompt" and "resource" — words that appear
 * in nearly every issue in an MCP repo, so the strongest signal in the system
 * fired almost universally and stopped discriminating. These are terms that only
 * show up when the issue is genuinely about the wire protocol.
 */
const MCP_HINTS = [
  "mcp",
  "stdio",
  "streamable http",
  "transport",
  "server/discover",
  "tools/list",
  "tools/call",
  "resources/read",
  "prompts/get",
  "jsonrpc",
  "json-rpc",
  "protocol version",
  "protocolversion",
  "_meta",
  "roots",
  "sampling",
  "elicitation",
  "initialize",
];

/** TS/React/MCP is where Bruno is strongest and most credible. */
export function stackMatch(candidate: Candidate, ctx: ScoreContext): Signal {
  const stack = ctx.policy.stack;
  const text = `${candidate.title} ${candidate.bodyExcerpt}`.toLowerCase();
  const mcpFlavoured = MCP_HINTS.some((h) => text.includes(h));

  if (stack.includes("mcp") && mcpFlavoured) {
    return {
      name: "stack",
      points: WEIGHTS.stackMatch,
      why: "MCP protocol work — the sharpest overlap of Bruno's shipped experience and his target identity",
    };
  }
  if (stack.includes("ts") || stack.includes("react")) {
    return { name: "stack", points: Math.round(WEIGHTS.stackMatch * 0.8), why: "TypeScript/React — his primary stack" };
  }
  if (stack.includes("mcp")) {
    return { name: "stack", points: Math.round(WEIGHTS.stackMatch * 0.6), why: "MCP ecosystem repo" };
  }
  if (stack.includes("python")) {
    return { name: "stack", points: Math.round(WEIGHTS.stackMatch * 0.35), why: "Python — workable, not his edge" };
  }
  return { name: "stack", points: 0, why: `${stack.join("/")} — outside his stack` };
}

/**
 * Lane fit.
 *
 * A PR that can merge is worth more than an issue — except where the project
 * credits the issue author on the resulting fix, which `vercel/ai` does
 * explicitly. There, an issue is a real, linkable contribution and the two are
 * level. This is the scoring consequence of the finding that reshaped the brief.
 */
/*
 * Measured on the live pool: 91% of candidates receive the full 25 here, because
 * ten of twelve repos have a PR lane. Within the PR lane it is therefore a
 * constant offset and does no ranking work — which is fine and deliberate. It
 * is kept because the two lanes are printed side by side with their scores, and
 * without it a PR-lane and an issue-lane number would not be comparable. Inside
 * the issue lane it still discriminates: credited (vercel/ai) 25 vs uncredited
 * (inspector) 13.
 */
export function laneFit(_candidate: Candidate, ctx: ScoreContext): Signal {
  const { policy } = ctx;

  if (policy.lane === "pr" || policy.lane === "both") {
    return { name: "lane", points: WEIGHTS.laneFit, why: "PR lane — a merged pull request is reachable here" };
  }
  if (policy.creditsIssueAuthor === true) {
    return {
      name: "lane",
      points: WEIGHTS.laneFit,
      why: "issue lane, but the project credits the issue author with co-authorship on the fix",
    };
  }
  return {
    name: "lane",
    points: Math.round(WEIGHTS.laneFit * 0.5),
    why: "issue lane — the contribution is the issue; maintainers implement it",
  };
}

/**
 * Freshness, measured from when the issue was **opened**.
 *
 * An earlier version scored from `max(firstSeenAt, createdAt)`, reasoning that
 * "fresh" should mean fresh to the queue. On the first run that made every
 * issue look new — the live run cheerfully described an issue opened in March
 * as "surfaced within the last week", which is exactly the kind of confident
 * wrongness that would send Bruno at a five-month-old ticket thinking it was
 * hot. Age is age. `firstSeenAt` earns its keep as a separate note below.
 */
export function freshness(candidate: Candidate, ctx: ScoreContext): Signal {
  const created = Date.parse(candidate.createdAt);
  if (!Number.isFinite(created)) {
    return { name: "fresh", points: 0, why: "no reliable open date" };
  }
  const days = (ctx.now.getTime() - created) / 86_400_000;

  // Newly surfaced but long open: worth saying, because it changes how you read
  // the silence around it.
  const seen = Date.parse(candidate.firstSeenAt);
  const newToQueue = Number.isFinite(seen) && (ctx.now.getTime() - seen) / 86_400_000 <= 7;
  const suffix = newToQueue && days > 30 ? " (new to this queue, but not new)" : "";

  if (days <= 7) {
    return { name: "fresh", points: WEIGHTS.freshness, why: `opened ${Math.max(1, Math.round(days))} days ago` };
  }
  if (days <= 60) {
    const decayed = Math.round(WEIGHTS.freshness * (1 - (days - 7) / 53));
    return { name: "fresh", points: decayed, why: `${Math.round(days)} days old — still live${suffix}` };
  }
  return {
    name: "fresh",
    points: 0,
    why: `${Math.round(days)} days old — if nobody has taken it, find out why before starting${suffix}`,
  };
}

/** Quiet issues are uncontested issues. */
export function uncontested(candidate: Candidate, _ctx: ScoreContext): Signal {
  if (candidate.hasLinkedPR === true) {
    // Contested candidates are dropped in the scan; this is belt and braces.
    return { name: "quiet", points: -WEIGHTS.uncontested, why: "an open PR already references it" };
  }
  // Thresholds tightened after measuring the live pool: `comments < 3` awarded
  // full marks to 81% of 603 candidates, which is not a signal, it is a
  // constant. Silence is only informative when it is actual silence.
  if (candidate.comments === 0) {
    return { name: "quiet", points: WEIGHTS.uncontested, why: "no comments at all — untouched" };
  }
  if (candidate.comments <= 2) {
    return {
      name: "quiet",
      points: Math.round(WEIGHTS.uncontested * 0.6),
      why: `${candidate.comments} comments — quiet`,
    };
  }
  if (candidate.comments <= 5) {
    return {
      name: "quiet",
      points: Math.round(WEIGHTS.uncontested * 0.25),
      why: `${candidate.comments} comments — some discussion already`,
    };
  }
  return { name: "quiet", points: 0, why: `${candidate.comments} comments — busy, likely already claimed` };
}

/**
 * The curl rule made mechanical: never submit a fix you have not reproduced. An
 * issue that tells you how to reproduce it is one you can actually verify.
 */
export function reproducible(candidate: Candidate, _ctx: ScoreContext): Signal {
  return candidate.reproPresent
    ? { name: "repro", points: WEIGHTS.repro, why: "describes how to reproduce it — verifiable before any code" }
    : { name: "repro", points: 0, why: "no reproduction described — confirm it exists before starting" };
}

/** His own tools give him first-hand bug-discovery surface, which is the best issue source he has. */
export function personalUse(candidate: Candidate, _ctx: ScoreContext): Signal {
  return candidate.personalUse
    ? { name: "uses", points: WEIGHTS.personalUse, why: "he actually runs this — first-hand context, and a credible report" }
    : { name: "uses", points: 0, why: "not a tool he uses day to day" };
}

/** A repo where nothing ever gets a reply will not merge anything either. */
export function engagement(_candidate: Candidate, ctx: ScoreContext): Signal {
  const { engagementRate, sampleSize } = ctx.stats;
  if (sampleSize < 5) {
    return { name: "engage", points: 0, why: "too few issues sampled to judge maintainer engagement" };
  }
  const points = Math.round(WEIGHTS.engagement * engagementRate);
  return {
    name: "engage",
    points,
    why: `${Math.round(engagementRate * 100)}% of open issues here have discussion (proxy, includes non-maintainer replies)`,
  };
}

/**
 * Whether this specific issue's labels open a gate that is otherwise shut —
 * `prs welcome` on fastmcp, `help wanted` on the TS SDK.
 */
export function gateOpen(candidate: Candidate, ctx: ScoreContext): Signal {
  const lower = candidate.labels.map((l) => l.toLowerCase());

  for (const rule of ctx.policy.labelRules) {
    if (rule.action === "skips-gate" && lower.includes(rule.label.toLowerCase())) {
      return { name: "gate", points: WEIGHTS.gateOpen, why: `labelled \`${rule.label}\` — ${rule.meaning}` };
    }
  }
  for (const rule of ctx.policy.labelRules) {
    if (rule.action === "target" && lower.includes(rule.label.toLowerCase())) {
      return { name: "gate", points: Math.round(WEIGHTS.gateOpen * 0.7), why: `labelled \`${rule.label}\` — ${rule.meaning}` };
    }
  }
  if (ctx.policy.prPolicy === "assignment-gated") {
    return { name: "gate", points: 0, why: "assignment-gated — a maintainer must assign you before you write code" };
  }
  return { name: "gate", points: 0, why: "no label shortcut; follow the repo's normal process" };
}

export const SCORERS = [
  stackMatch,
  laneFit,
  freshness,
  uncontested,
  reproducible,
  personalUse,
  engagement,
  gateOpen,
] as const;
