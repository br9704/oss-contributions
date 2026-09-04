---
id: d550a5da-3e10-4c28-9e93-f898def7c166
title: "ossq — Project Summary"
type: project-summary
project: "OSS Contributions"
kind: coding
stack: "TypeScript · Node ≥22.18 · commander · vitest · GitHub REST · launchd · ccline"
status: active
health: amber
health_note: "the engine is complete, tested and running weekly, but 2 dirty files and 1 unpushed commit sit uncommitted in a single copy on this machine, and the ranking heuristic has never been validated against a single real outcome"
last_commit: "2026-08-15"
last_commit_note: "0d0963c · docs: link the case study on brunojaamaa.dev (UNPUSHED)"
path: "/Users/brunojaamaa/Desktop/oss-contributions"
live_url: "https://brunojaamaa.dev/projects/oss-contributions"
repo: "https://github.com/br9704/oss-contributions"
cluster: "personal"
tags:
  - "#report"
  - "#project"
  - "#ld/living"
  - "#stack/node"
  - "#status/active"
  - "#cluster/personal"
created: "2026-08-17"
updated: "2026-08-19"
source_path: "/Users/brunojaamaa/Desktop/oss-contributions"
---

# ossq — Project Summary

**`ossq` finds open-source issues worth contributing to, and cannot contribute to them.**
It scans **12 hand-curated repos** every Monday at 09:00 Melbourne, scores every open issue
against one person's actual shipped skills, and writes a capped **10-item** shortlist to
`CANDIDATES.md`. A human reads that file and decides. The tool has never opened a pull
request, filed an issue, posted a comment or requested an assignment, and `src/guard.ts`
plus **23 tests** make it incapable of doing so.

🟢 **active.** Built in **two days**, 2026-08-14 to 2026-08-15, across **24 commits** and
twelve sprints. The engine is finished. The scheduled job is installed and firing. What
remains is not code.

## Purpose

Through 2025 and 2026 maintainers were buried in AI-generated contributions and answered
with policy. curl killed its bug bounty in January 2026 after fabricated reports pushed
valid submissions below roughly **5%**. QEMU, NetBSD, Gentoo and Zig banned AI
contributions outright. tldraw auto-closes external PRs by default. LangChain called mass
automated contribution *"a denial-of-service attack on our human effort."*

So an agent that opens pull requests is the exact pattern being banned. `ossq` is the other
one. Its output is a file, not an action, and the boundary is enforced in a choke point
every request passes through rather than in an instruction that can be forgotten.

The second thing it does is refuse to treat every repo the same. `modelcontextprotocol/inspector`
accepts issues and not pull requests, even from org members with write access. `vercel/ai`
credits issue authors with co-authorship on the resulting fix. So candidates route into two
lanes — one where a merged PR is reachable, one where the contribution *is* the issue — and
each candidate prints the rules of the repo it came from beside it.

## State

The engine is complete and running. `scan · queue · rules · doctor` all work, the weekly
launchd job `dev.jaamaa.ossq` is installed and last exited **0**, and `ossq doctor` reports
all eight surfaces wired. The repo is public and the case study is live on
brunojaamaa.dev.

⚠️ **Three things are not clean.** The working tree carries **2 dirty files**, there is **1
unpushed commit**, and the README's headline numbers are now stale against the latest scan.
All three are the same root cause: the Monday job fired on **2026-08-17** and regenerated
its own output after the last commit was made. See [[(Note) Uncommitted Work]].

🔴 **The heuristic has never been validated.** No queued candidate has become a merged PR or
a maintainer-shipped fix. There is no evidence that a score of 125 predicts anything at all.
This is stated plainly in the repo's own README and `PROJECT.json`, and it is the honest
ceiling on every claim the project makes.

## Key numbers

| | |
|---|---|
| Commits | **24**, all on `main`, 2026-08-14 to 2026-08-15 |
| Unpushed | **1** commit, `0d0963c` |
| Dirty files | **2** — `CANDIDATES.md`, `runs/ledger.jsonl` |
| Source | **3,518** lines of TypeScript across **22** `src/` files, plus scripts and the segment |
| Tests | **213** across **12** files, ~300 ms, zero network calls |
| Guard tests | **23**, the spine of the project |
| Repos watched | **12** scanned, **3** explicitly excluded with a dated reason |
| Latest scan | 2026-08-16T23:13Z · **573** considered · **10** queued · 7 PR lane, 3 issue lane |
| Scan cost | **76** API requests cold, **0** warm |
| Endpoint noise | **1430 of 2287** fetched "issues" were pull requests, **63%** |
| Repo size on disk | **97 MB**, of which **49 MB** `node_modules`, **37 MB** `.cache`, **7.4 MB** `runs/` |
| Documentation | `masterplan.md` **790** lines · `PLAYBOOK.md` **416** generated · `README.md` **348** |

## Top risks

1. ⚠️ **The uncommitted work is single-copy.** Two dirty files and one unpushed commit exist
   nowhere else. A `git checkout .` or a disk failure loses them. See
   [[(Note) Uncommitted Work]].
2. ⚠️ **The remote is public, so pushing publishes.** This repo is read by the maintainer
   communities it names. A careless push is a reputational event, not a git event.
3. 🔴 **Zero outcome validation.** The whole ranking model is unfalsified. Until a queued
   candidate lands, the project proves the guard works and nothing else.
4. ⚠️ **Policy data goes stale on a timer.** All 12 repos were verified on **2026-08-14**
   with a 30 to 60 day window. The scanner already detected `modelcontextprotocol/python-sdk`
   changing its CONTRIBUTING on 2026-08-15, and the stored `verifiedAt` is now older than
   that document.
5. ⚠️ **A burned credential.** An Aethereum bearer token was committed in four agent config
   files at the first commit. It has been purged from git history, but `PROJECT.json` says
   plainly to treat it as burned and rotate it. That rotation is still listed as owner-gated.

## Next 5 actions

1. Decide the fate of the **2 dirty files and the unpushed commit** — they are safe to
   publish, and the analysis is in [[(Note) Uncommitted Work]]. Bruno's call, not an agent's.
2. Rotate the Aethereum bearer token. Still open in `PROJECT.json`'s `ownerGated` list.
3. Re-read `modelcontextprotocol/python-sdk`'s CONTRIBUTING and bump its `verifiedAt`. The
   drift detector already fired.
4. Submit the prepared fix for
   [`typescript-sdk#2619`](https://github.com/modelcontextprotocol/typescript-sdk/issues/2619).
   Reproduced from source, **9** tests written failing first, that project's client suite
   from **785 to 794** passing. The tool cannot submit it.
5. Start recording outcomes so the heuristic can be validated. Top of the repo's own backlog.

## The ten links that matter

[[(Note) What ossq Is]] · [[(Note) Uncommitted Work]] · [[(Note) Honest State]] ·
[[(Note) The Guard]] · [[(Note) The Scoring Model]] · [[(Note) System Architecture]] ·
[[(Note) Command Surface]] · [[(Note) The Watchlist]] · [[(Note) Roadmap and Owner Gates]] ·
[[(Report) Gaps & Questions]]

## Up

[[(Map) Master Map]] · [[(Guide) BRUNO HQ]] · [[(Map) BRUNO HQ]]
