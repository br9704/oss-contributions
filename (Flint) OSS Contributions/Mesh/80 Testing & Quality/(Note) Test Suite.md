---
id: b38876a9-f6d3-4859-8564-80070c303832
title: "Test Suite"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/test"
---

# Test Suite

**213 tests across 12 files, about 300 ms, zero network calls.** The GitHub client is
exercised against stubs, and the guard's call counter is asserted at **zero** for the paths
that must never touch the network. Verbatim output is committed at
`docs/evidence/test-run.txt`.

Runner is `vitest` 2.1, config `vitest.config.ts` (7 lines).

## The twelve files

| File | Lines | What it holds |
|---|---|---|
| `score.test.ts` | 290 | The eight signals, the cap, the issue floor, the per-repo cap |
| `github.test.ts` | 236 | Client, governor, cache, search degradation, against stubs |
| `queue.test.ts` | 229 | `CANDIDATES.md` generation and `queue.json` round-tripping |
| `candidate.test.ts` | 189 | Normalisation, PR-vs-issue detection, linked-PR unknown handling |
| `scan.test.ts` | 183 | Scan orchestration, filtering, drift detection |
| `policy.test.ts` | 166 | ⭐ Regenerates `PLAYBOOK.md` and compares **byte-for-byte** |
| `doctor.test.ts` | 145 | The eight checks and the warn-vs-fail exit code rule |
| `prune.test.ts` | 125 | Run-artifact and cache pruning |
| `templates.test.ts` | 120 | ⭐ Derives each repo's requirements from the watchlist and asserts the templates state them in prose |
| `segment.test.ts` | 120 | The ccline segment, including the zero-network assertion |
| `guard.test.ts` | 115 | ⭐ **23 tests.** The spine. |
| `style.test.ts` | 46 | TTY, `NO_COLOR`, `CI` detection |

## The three suites that carry invariants rather than behaviour

**`guard.test.ts`** tries every non-GET method, every non-GitHub host, and every shape of
`gh` command that would write. The project's stated rule: *if this file ever fails, nothing
else in the repo matters.* CI runs it a second time as its own named step.

**`policy.test.ts`** regenerates `PLAYBOOK.md` from `watchlist.json` and compares it
byte-for-byte with the committed file. Documentation cannot drift from what the scanner
enforces.

**`templates.test.ts`** derives each repo's requirements from the watchlist and asserts the
contribution templates carry them in prose. A disclosure requirement that quietly falls out
of a template is *"a tool actively misleading its user."*

## The test-suite blind spot, stated by the project itself

The **atom fallback's unit tests passed throughout** while the endpoint was returning HTTP
406 in the real world, because they parse a synthetic fixture. Only the live run found it.
That is the reason `scripts/live-check.ts` and `scripts/signal-spread.ts` exist: two
measurement scripts that run against reality rather than fixtures.

The same lesson applies to the ccline segment, whose fail-soft property was only ever true
on a machine where its peer dependency was installed. See [[(Note) CI and Publishing]].

## Growth

`docs/evidence/test-run.txt` records that an earlier capture on the same day read **204
tests across 11 files**. The difference is `prune.test.ts`, added when `ossq scan` learned
to prune its own output.

## Related

[[(Note) The Guard]] · [[(Note) CI and Publishing]] · [[(Note) Honest State]] ·
[[(Note) Data Models]]
