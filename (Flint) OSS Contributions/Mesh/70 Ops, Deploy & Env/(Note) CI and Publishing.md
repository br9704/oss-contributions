---
id: cac90849-b8f8-4b7f-ac61-b457ab4d00b5
title: "CI and Publishing"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/.github/workflows/ci.yml"
---

# CI and Publishing

**There is no deploy. There is a public repo, a CI workflow, and a case study.** The package
is `private: true` and has never gone to npm.

## Publishing state

| | |
|---|---|
| Remote | `https://github.com/br9704/oss-contributions.git` ⚠️ **PUBLIC** |
| `PROJECT.json` status | `"published"` |
| Case study | `https://brunojaamaa.dev/projects/oss-contributions` |
| npm | none — `private: true` |
| License | MIT |
| Unpushed | ⚠️ **1 commit**, `0d0963c` → [[(Note) Uncommitted Work]] |

⚠️ **Pushing publishes.** This repo is read by the maintainer communities it names, and its
whole argument is about being a good citizen of those communities. A careless push is a
reputational event, not a git event.

## The CI workflow

`.github/workflows/ci.yml`, on push and pull request against `main`, `permissions: contents:
read`, Ubuntu, Node **22.18** with npm cache.

| Step | What it proves |
|---|---|
| `npm ci` | Triggers `prepare`, so this also proves the build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | All 213 tests |
| **`guard — read-only invariant`** | Runs `test/guard.test.ts` again on its own, so a failure reads as a **design** failure rather than a test failure |
| `playbook is not stale` | Regenerates `PLAYBOOK.md` and runs `git diff --exit-code` on it. If the docs have drifted from the scanner, CI fails. |
| `statusline segment is fail-soft` | Pipes `not json at all {{{` into `segment/ccline.mjs` and asserts **exit 0** and an **empty stderr** |

## The check that failed on the first public push

The fail-soft step failed immediately, and it was correct to. `ccline-cli` is a **peer
dependency** that exists as a local symlink on Bruno's machine and is simply absent in a
clean checkout. A static `import` of a missing module is an **uncatchable resolution
failure** that exits 1 with a stack trace on stderr, which is precisely what the inherited
ccline invariant forbids.

The segment had only ever been fail-soft on a machine where its dependency was installed.
Every import in it is now dynamic and inside the try. Two commits, `0821a39` and `66538e3`.

Two more defects surfaced in the same documentation pass: `scripts/` sat outside the
typecheck despite holding two npm entry points, and widening `tsconfig.json` to include it
surfaced a dead import on the first run.

## Evidence, committed

`docs/evidence/` holds six receipts plus a README explaining them. Every headline number in
the README links to one.

| File | What it evidences |
|---|---|
| `scan-summary.json` | 594 considered, 10 queued, 2287 fetched, 58 s, 76 requests |
| `exclusions.json` | 1430 of 2287 fetched items were pull requests, 63% |
| `ledger.jsonl` | A committed snapshot of the run ledger |
| `live-check.txt` | 12 core requests, 13 budget units, 0 backoffs, 0 failures, 4941/5000 |
| `signal-spread.txt` | min 54, p25 77, p50 88, p75 100, max 125 |
| `test-run.txt` | 213 tests across 12 files, verbatim |

⚠️ `docs/evidence/` is a **snapshot**, correctly labelled as one. The live `CANDIDATES.md`
now reads **573** considered, not 594, so the README's headline number is one scan behind.

## Related

[[(Note) The Weekly Job]] · [[(Note) Test Suite]] · [[(Note) Uncommitted Work]] ·
[[(Note) The Guard]]
