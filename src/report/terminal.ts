/**
 * The terminal render.
 *
 * Design is inherited from gitpulse/MOTION.md, not invented here: monochrome
 * with green reserved for positive/live values, `>` for machine speech,
 * box-drawing structure, meters, counters not vibes. Colour and any staging are
 * off when the output is not a TTY, or under NO_COLOR / CI.
 *
 * This view is for scanning; CANDIDATES.md is for deciding. So it shows score,
 * lane, repo, title and the single most important rule — and nothing else.
 */
import type { RankedQueue, ScoredCandidate } from "../score/index.ts";
import { meter, rule, Style } from "./style.ts";

const TITLE_WIDTH = 44;

function truncate(s: string, width: number): string {
  return s.length <= width ? s.padEnd(width) : `${s.slice(0, width - 1)}…`;
}

/** The one thing about this candidate that would get it closed if ignored. */
function warning(scored: ScoredCandidate): string | undefined {
  const { policy } = scored;
  if (policy.claimComments === "forbidden") return "no claiming comments";
  if (policy.disclosure === "required") return "disclosure required";
  if (policy.prPolicy === "maintainers-only") return "issue only — no PR";
  if (policy.prPolicy === "assignment-gated") return "needs assignment";
  if (policy.cla === true) return "CLA required";
  return undefined;
}

function renderRow(scored: ScoredCandidate, index: number, style: Style, maxScore: number): string {
  const { candidate: c } = scored;
  const bar = meter(maxScore === 0 ? 0 : scored.score / maxScore, 8);
  const score = style.green(String(scored.score).padStart(3));
  const ref = `${c.repo.split("/")[1] ?? c.repo}#${c.number}`;
  const warn = warning(scored);

  return (
    `  ${String(index).padStart(2)}. ${bar} ${score}  ${truncate(c.title, TITLE_WIDTH)}  ` +
    `${style.dim(truncate(ref, 22))}${warn === undefined ? "" : style.dim(` ${warn}`)}`
  );
}

function renderLane(
  heading: string,
  entries: readonly ScoredCandidate[],
  style: Style,
  maxScore: number,
  emptyNote: string,
): string[] {
  const lines: string[] = [];
  lines.push(style.bold(heading));
  lines.push(style.dim(rule(96)));
  if (entries.length === 0) {
    lines.push(style.dim(`  ${emptyNote}`));
  } else {
    entries.forEach((s, i) => lines.push(renderRow(s, i + 1, style, maxScore)));
  }
  lines.push("");
  return lines;
}

export interface TerminalMeta {
  readonly scannedAt: string;
  readonly consideredCount: number;
  readonly queueAgeHours?: number | undefined;
  readonly drift: readonly { repo: string }[];
  readonly stalePolicies: readonly string[];
}

export function renderTerminal(queue: RankedQueue, meta: TerminalMeta, style = new Style()): string {
  const all = [...queue.prLane, ...queue.issueLane];
  const maxScore = all.reduce((m, s) => Math.max(m, s.score), 0);
  const lines: string[] = [];

  lines.push("");
  lines.push(
    style.say(
      `${style.green(String(all.length))} candidates from ${meta.consideredCount} considered · scanned ${meta.scannedAt.slice(0, 16).replace("T", " ")}`,
    ),
  );
  if (meta.queueAgeHours !== undefined && meta.queueAgeHours > 24 * 8) {
    // A stale queue that looks fresh is worse than no queue.
    lines.push(style.say(`queue is ${Math.round(meta.queueAgeHours / 24)} days old — run a scan`));
  }
  lines.push("");

  lines.push(...renderLane("PR LANE — a merged pull request is reachable", queue.prLane, style, maxScore, "nothing this week"));
  lines.push(...renderLane("ISSUE LANE — the contribution is the issue", queue.issueLane, style, maxScore, "nothing this week"));

  for (const d of meta.drift) {
    lines.push(style.say(`${d.repo} changed its contribution rules — re-read before acting`));
  }
  if (meta.stalePolicies.length > 0) {
    lines.push(style.say(`policies past re-verify: ${meta.stalePolicies.join(", ")}`));
  }

  lines.push(style.say("this tool found these; it acted on none of them"));
  lines.push("");
  return lines.join("\n");
}
