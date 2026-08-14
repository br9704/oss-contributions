/**
 * The ccline segment's logic, kept pure and dependency-free.
 *
 * The render path has one hard invariant, inherited from ccline: **it never
 * touches the network, never throws out, and never exits non-zero.** A broken
 * statusline must not disturb a Claude Code session. So this module only reads a
 * file that `ossq scan` already wrote, and every failure mode returns `null` —
 * which ccline treats as "this segment has nothing to say" and drops it.
 *
 * Splitting the logic from the ccline wiring means it is testable without
 * ccline installed, and the wiring stays a dozen lines that cannot hide a bug.
 */
import { readFileSync } from "node:fs";

export interface SegmentOutput {
  readonly text: string;
  readonly color: "green" | "gray" | "yellow";
}

export interface QueueSummary {
  readonly total: number;
  readonly prLane: number;
  readonly issueLane: number;
  readonly ageHours: number;
}

/** A queue older than this is reported as stale rather than as news. */
export const STALE_AFTER_HOURS = 24 * 8;

/**
 * Reads the stored queue. Any failure — missing file, unreadable, corrupt JSON,
 * unexpected shape — is a miss, never an error.
 */
export function readQueueSummary(path: string, now: number): QueueSummary | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null) return null;
  const root = parsed as Record<string, unknown>;
  const queue = root["queue"];
  const meta = root["meta"];
  if (typeof queue !== "object" || queue === null) return null;
  if (typeof meta !== "object" || meta === null) return null;

  const q = queue as Record<string, unknown>;
  const prLane = Array.isArray(q["prLane"]) ? q["prLane"].length : 0;
  const issueLane = Array.isArray(q["issueLane"]) ? q["issueLane"].length : 0;

  const scannedAt = (meta as Record<string, unknown>)["scannedAt"];
  const scanned = typeof scannedAt === "string" ? Date.parse(scannedAt) : Number.NaN;
  const ageHours = Number.isFinite(scanned) ? (now - scanned) / 3_600_000 : Number.POSITIVE_INFINITY;

  return { total: prLane + issueLane, prLane, issueLane, ageHours };
}

/**
 * Formats the summary.
 *
 * A segment with nothing to say says nothing — an empty queue renders nothing at
 * all rather than `oss 0`, which would be permanent noise in exchange for no
 * information. Green is reserved for a live, current queue; a stale one goes
 * grey and says so, because a stale queue that looks fresh is worse than none.
 */
export function formatSegment(summary: QueueSummary | null): SegmentOutput | null {
  if (summary === null || summary.total === 0) return null;

  if (summary.ageHours > STALE_AFTER_HOURS) {
    const days = Math.round(summary.ageHours / 24);
    return { text: `oss ${summary.total} (${days}d old)`, color: "gray" };
  }

  return { text: `oss ${summary.total}`, color: "green" };
}

export function renderQueueSegment(path: string, now: number): SegmentOutput | null {
  try {
    return formatSegment(readQueueSummary(path, now));
  } catch {
    // Belt and braces. ccline survives a throwing segment, but this path must
    // not be the thing that proves it.
    return null;
  }
}
