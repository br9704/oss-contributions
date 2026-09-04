---
id: d794d498-41e5-429a-b071-a6935c270590
title: "The Scoring Model"
type: "note"
project: "OSS Contributions"
tags:
  - "#note"
  - "#project"
  - "#ld/living"
  - "#stack/node"
  - "#status/active"
  - "#cluster/personal"
status: active
created: "2026-08-17"
updated: "2026-08-19"
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/src/score"
---

# The Scoring Model

**Eight signals, each independently testable, each carrying the sentence that explains its
own points.** Every candidate in `CANDIDATES.md` prints the arithmetic that produced its
number, so a human can disagree with the tool line by line.

Weights live in one place, `WEIGHTS` in `src/score/signals.ts`, so they can be tuned against
real output rather than hunted through modules.

## The eight

| Signal | Max | What it measures |
|---|---|---|
| `stackMatch` | **30** | MCP protocol work, then TypeScript/React. The sharpest overlap of Bruno's shipped experience and his target identity. |
| `laneFit` | **25** | Whether a merged PR is reachable in this repo at all. |
| `freshness` | **20** | Age from `createdAt`. Decays. |
| `personalUse` | **18** | Whether Bruno actually runs the tool — first-hand context makes a credible report. |
| `uncontested` | **15** | No comments at all, or few. Untouched issues. |
| `repro` | **12** | The issue describes how to reproduce it, so it is verifiable before any code. |
| `gateOpen` | **10** | Label gates: assignment-gated scores 0, `prs welcome` scores full. |
| `engagement` | **8** | Fraction of the repo's open issues carrying at least one comment. A proxy. |

Observed spread across the whole pool after tuning: **min 54, p25 77, p50 88, p75 100, max
125.** The distribution moves by a point or two between days.

## The cap, and why it exists

```
cap 10 · issue-lane floor 3 · per-repo cap 2
```

Volume is the spam signal the whole project exists to avoid. PR-lane candidates score higher
by construction, so without an issue-lane floor the scoring would have quietly undone the
dual-lane decision. And the first live queue was **seven of seven candidates from one
repo**, because most signals are repo-level and ties broke alphabetically. The per-repo cap
exists because of that run.

## Two dead signals, found by measuring the pool

The measurement that mattered was running the spread over the **whole pool**, not the queue.
Neither defect is findable from the top ten, where everything scores high by construction.
`scripts/signal-spread.ts` exists for exactly this.

**"Few comments" awarded full marks to 81% of the pool.** A constant wearing a weight.
Regraded.

**The MCP keyword list contained "tool", "prompt" and "resource"** — words in nearly every
issue in an MCP repo — so the heaviest signal in the system fired almost universally.
Replaced with wire-protocol vocabulary: `mcp`, `stdio`, `streamable http`, `transport`,
`server/discover`, `tools/list`, `tools/call`, `resources/read`, `prompts/get`, `jsonrpc`,
`protocol version`, `_meta`, `roots`, `sampling`, `elicitation`, `initialize`. The queue
visibly changed, and now leads with protocol bugs instead of "Log exceptions in tool calls".

## Two near-constants kept on purpose

`laneFit` awards full marks to **91%** of the pool because ten of twelve repos have a PR
lane. `gateOpen` fires on **9%** because the labels it reads are rare. Both are documented
as such in `src/score/signals.ts` rather than removed: the two lanes print side by side with
their scores, and without lane fit those numbers would not be comparable.

## The freshness bug worth remembering

Freshness was originally computed from `max(firstSeenAt, createdAt)`, on the theory that
"fresh" meant fresh *to the queue*. That made the first run describe an issue opened five
months earlier as *"surfaced within the last week"*. It now measures from `createdAt` only.

## The unknown-stays-unknown rule

An issue with an unresolved linked-PR status stays unknown. Guessing "no PR references this"
would promote a contested issue to the top of the queue, which is the worst failure this tool
has. Only a **confirmed** open PR causes a drop. `--linked-pr-budget` controls how many
candidates get resolved, default **40**.

## The honest limit

None of this has been validated against an outcome. See [[(Note) Honest State]].

## Related

[[(Note) What ossq Is]] · [[(Note) The Watchlist]] · [[(Note) Honest State]] ·
[[(Note) System Architecture]]
