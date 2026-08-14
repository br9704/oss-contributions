/**
 * PLAYBOOK.md is GENERATED from watchlist.json.
 *
 * The point of generating it: the rules the scanner enforces and the rules the
 * human reads are the same bytes. Hand-written policy prose drifts; this cannot.
 * (The RULES.md pattern, borrowed from mcpaudit.)
 *
 * Output must be deterministic — same input, byte-identical output — so a test
 * can assert the committed file is in sync. That is why nothing here depends on
 * the current time: staleness is a runtime report (`ossq rules --write`,
 * `ossq doctor`), never baked into the document, or the sync test would start
 * failing on a calendar boundary rather than on a real drift.
 */
import { BRAND } from "../brand.ts";
import { type Lane, type RepoPolicy, type Watchlist } from "./schema.ts";

const LANE_LABEL: Record<Lane, string> = {
  pr: "PR lane",
  issue: "Issue lane",
  both: "Both lanes",
};

const PR_POLICY_LABEL: Record<RepoPolicy["prPolicy"], string> = {
  open: "open — a PR can go straight up",
  "issue-first": "issue-first — a linked issue must exist",
  "assignment-gated": "assignment-gated — a maintainer must assign you before you write code",
  "maintainers-only": "maintainers-only — outsiders do not open PRs here",
};

const CLAIM_LABEL: Record<RepoPolicy["claimComments"], string> = {
  forbidden: "**never** comment to claim an issue — it is ignored and counts as noise",
  expected: "commenting to request assignment is the documented path",
  "n/a": "not applicable — there is no outsider PR lane",
};

const DISCLOSURE_LABEL: Record<RepoPolicy["disclosure"], string> = {
  none: "not required by the project (disclose anyway if asked)",
  required: "**required** — undisclosed AI assistance gets the contribution closed",
  "assisted-by": "**required** — use an `Assisted-by:` trailer",
};

function tierName(tier: RepoPolicy["tier"]): string {
  switch (tier) {
    case 1:
      return "Tier 1 — MCP-ecosystem identity";
    case 2:
      return "Tier 2 — stack fit";
    case 3:
      return "Tier 3 — tutorial repos";
  }
}

function renderRepo(p: RepoPolicy): string {
  const lines: string[] = [];
  lines.push(`### \`${p.repo}\``);
  lines.push("");
  lines.push(`**${p.headline}**`);
  lines.push("");
  lines.push(`| | |`);
  lines.push(`|---|---|`);
  lines.push(`| Lane | ${LANE_LABEL[p.lane]} |`);
  lines.push(`| PR policy | ${PR_POLICY_LABEL[p.prPolicy]} |`);
  lines.push(`| Claiming comments | ${CLAIM_LABEL[p.claimComments]} |`);
  lines.push(`| AI disclosure | ${DISCLOSURE_LABEL[p.disclosure]} |`);
  lines.push(`| Stack | ${p.stack.join(" · ")} |`);
  if (p.skipIssueFirstWhen !== undefined) {
    lines.push(`| Gate can be skipped when | ${p.skipIssueFirstWhen} |`);
  }
  if (p.versionLabels !== undefined) {
    lines.push(`| Version label required | ${p.versionLabels.map((l) => `\`${l}\``).join(" or ")} |`);
  }
  if (p.creditsIssueAuthor === true) {
    lines.push(`| Credit | issue authors get co-authorship on the resulting fix |`);
  }
  if (p.cla === true) {
    lines.push(`| CLA | required before a PR can merge |`);
  }
  if (p.personalUse) {
    lines.push(`| Personal use | Bruno runs this — his own bug reports here are first-hand |`);
  }
  lines.push("");

  if (p.quote !== undefined) {
    lines.push(`> ${p.quote}`);
    lines.push("");
  }

  if (p.autoCloseTriggers.length > 0) {
    lines.push("**Gets closed on sight:**");
    lines.push("");
    for (const trigger of p.autoCloseTriggers) lines.push(`- ${trigger}`);
    lines.push("");
  }

  if (p.labelRules.length > 0) {
    lines.push("**Labels:**");
    lines.push("");
    lines.push("| Label | Means | |");
    lines.push("|---|---|---|");
    for (const rule of p.labelRules) {
      const mark = rule.action === "target" ? "✅ target" : rule.action === "avoid" ? "⛔ avoid" : "🔓 skips the gate";
      lines.push(`| \`${rule.label}\` | ${rule.meaning} | ${mark} |`);
    }
    lines.push("");
  }

  if (p.notes.length > 0) {
    lines.push("**Notes:**");
    lines.push("");
    for (const note of p.notes) lines.push(`- ${note}`);
    lines.push("");
  }

  lines.push(
    `*Source: [CONTRIBUTING.md](${p.sourceUrl}) · verified ${p.verifiedAt} · re-verify after ${p.staleAfterDays} days*`,
  );
  lines.push("");
  return lines.join("\n");
}

export function renderPlaybook(watchlist: Watchlist): string {
  const out: string[] = [];
  out.push(`# ${BRAND.playbookFile} — contribution rules per repo`);
  out.push("");
  out.push(
    `> **Generated from \`${BRAND.watchlistFile}\` by \`${BRAND.name} rules\`. Do not edit by hand —`,
  );
  out.push("> edit the watchlist and regenerate, or the scanner and this page will disagree.");
  out.push("");
  out.push(
    "Rules differ sharply between these repos, and violating one is an instant close. Read the entry",
  );
  out.push("for a repo **before** doing anything in it.");
  out.push("");
  out.push("## The two lanes");
  out.push("");
  out.push(
    "Not every repo can merge an outsider's PR. Some have moved to a model where the contribution",
  );
  out.push(
    "*is* the issue and maintainers do the implementation. A queue that mixes the two produces",
  );
  out.push("closed PRs, so every candidate is routed to a lane and carries its repo's rules.");
  out.push("");
  out.push("| Lane | What lands | Repos |");
  out.push("|---|---|---|");

  const prLane = watchlist.repos.filter((r) => r.lane === "pr");
  const issueLane = watchlist.repos.filter((r) => r.lane === "issue");
  const bothLane = watchlist.repos.filter((r) => r.lane === "both");
  const list = (rs: readonly RepoPolicy[]): string =>
    rs.length > 0 ? rs.map((r) => `\`${r.repo}\``).join(", ") : "—";

  out.push(`| PR | a merged pull request | ${list(prLane)} |`);
  out.push(`| Issue | an issue or prompt submission a maintainer ships | ${list(issueLane)} |`);
  out.push(`| Both | depends on the issue's labels | ${list(bothLane)} |`);
  out.push("");

  for (const tier of [1, 2, 3] as const) {
    const repos = watchlist.repos.filter((r) => r.tier === tier);
    if (repos.length === 0) continue;
    out.push(`## ${tierName(tier)}`);
    out.push("");
    for (const p of repos) out.push(renderRepo(p));
  }

  if (watchlist.exclusions.length > 0) {
    out.push("## Deliberately excluded");
    out.push("");
    out.push("Kept here so the reasoning isn't lost and nobody re-adds them.");
    out.push("");
    for (const e of watchlist.exclusions) {
      out.push(`- **\`${e.repo}\`** — ${e.reason} *(verified ${e.verifiedAt})*`);
    }
    out.push("");
  }

  out.push("---");
  out.push("");
  out.push(
    `*${watchlist.repos.length} repos · ${watchlist.exclusions.length} exclusions · regenerate with \`${BRAND.name} rules --write\`*`,
  );
  out.push("");
  return out.join("\n");
}

/** Single-repo view for `ossq rules --repo owner/name`. */
export function renderRepoRules(policy: RepoPolicy): string {
  return renderRepo(policy);
}
