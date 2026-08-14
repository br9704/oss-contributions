/**
 * The queue as data, so `ossq queue` and the ccline segment can render it
 * without re-scanning (and, for the segment, without touching the network at
 * all — that is a hard invariant of the render path).
 *
 * Also the run ledger: one line per scan, appended, never rewritten. It is what
 * turns "the queue said this was a good candidate" into something checkable
 * months later.
 */
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { RankedQueue } from "../score/index.ts";
import type { QueueMeta } from "./write.ts";

export interface StoredQueue {
  readonly meta: QueueMeta;
  readonly queue: RankedQueue;
}

export function queueStatePath(root: string): string {
  return resolve(root, "runs", "queue.json");
}

export function ledgerPath(root: string): string {
  return resolve(root, "runs", "ledger.jsonl");
}

export function saveQueue(root: string, stored: StoredQueue): void {
  mkdirSync(resolve(root, "runs"), { recursive: true });
  writeFileSync(queueStatePath(root), `${JSON.stringify(stored, null, 2)}\n`, "utf8");
}

export function loadQueue(root: string): StoredQueue | undefined {
  try {
    return JSON.parse(readFileSync(queueStatePath(root), "utf8")) as StoredQueue;
  } catch {
    return undefined;
  }
}

export interface LedgerEntry {
  readonly scannedAt: string;
  readonly considered: number;
  readonly queued: number;
  readonly prLane: number;
  readonly issueLane: number;
  readonly contested: number;
  readonly requests: number;
}

export function appendLedger(root: string, entry: LedgerEntry): void {
  mkdirSync(resolve(root, "runs"), { recursive: true });
  appendFileSync(ledgerPath(root), `${JSON.stringify(entry)}\n`, "utf8");
}

/** Hours since the queue was last written, or undefined if there is no queue. */
export function queueAgeHours(stored: StoredQueue | undefined, now: Date): number | undefined {
  if (stored === undefined) return undefined;
  const scanned = Date.parse(stored.meta.scannedAt);
  if (!Number.isFinite(scanned)) return undefined;
  return (now.getTime() - scanned) / 3_600_000;
}
