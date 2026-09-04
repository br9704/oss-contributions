---
id: c8c331bc-48e9-4c57-948e-7867b0e0d5d6
title: "Uncommitted Work"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions"
---

# Uncommitted Work

**Verdict: all of it is safe to publish, and none of it is dangerous to lose.** The two
dirty files are machine-generated output from the weekly scan, regenerable by running
`ossq scan` again. The unpushed commit is two lines of documentation. Nothing here contains
a secret, a private path or a personal brief.

⚠️ **But it exists in exactly one copy on this machine.** Nothing has been pushed since
2026-08-15. Do not `git checkout .`, do not `git stash`, do not `git clean`. Do not commit
or push it either — that is Bruno's call, on a public repo.

## What made it dirty

The launchd job did. `dev.jaamaa.ossq` is installed at
`~/Library/LaunchAgents/dev.jaamaa.ossq.plist` and fires **Monday 09:00 Melbourne local**.
It fired on **Monday 2026-08-17 at 09:13 local** — `2026-08-16T23:13:25.588Z` — ran
`ossq scan --quiet`, and rewrote the two files it is designed to rewrite. `launchctl list`
reports its last exit status as **0**.

This is the tool working correctly. It is not a half-finished edit.

## File 1 — `CANDIDATES.md`

**75 lines changed, 37 added and 39 removed.** The whole file is generated; the header says
so. The diff is entirely the difference between the scan of 2026-08-15 and the scan of
2026-08-17.

| What changed | From | To |
|---|---|---|
| Scan timestamp | `2026-08-15T09:06:46.666Z` | `2026-08-16T23:13:25.588Z` |
| Candidates considered | **594** | **573** |
| Queue size | 10 (cap 10) | 10 (cap 10) |
| Ages on every candidate | "opened 4 days ago" | "opened 6 days ago" |
| Engagement percentages | 61%, 65% | 59%, 64% |
| Slot 7 | `PrefectHQ/fastmcp#4788` — 102 | `browserbase/stagehand#2745` — 101 |

Everything in it is publicly visible GitHub data: issue titles, issue numbers, labels,
comment counts, and the arithmetic of the score. There are no local paths, no usernames
beyond `br9704`, and no credentials. **Safe to publish.**

## File 2 — `runs/ledger.jsonl`

**One line appended.** The ledger is append-only by design and is the one thing under
`runs/` that is tracked — `.gitignore` carries `runs/*` and then `!runs/ledger.jsonl`,
with a comment explaining that it is the evidence every number in the README points at.

```
{"scannedAt":"2026-08-16T23:13:25.588Z","considered":573,"queued":10,
 "prLane":7,"issueLane":3,"contested":16,"requests":77}
```

Six integers and a timestamp. The file is now **8** lines. **Safe to publish.**

## The unpushed commit — `0d0963c`

```
0d0963c  2026-08-15  docs: link the case study on brunojaamaa.dev
         PROJECT.json | 3 ++-
         README.md    | 2 ++
         2 files changed, 4 insertions(+), 1 deletion(-)
```

Three changes, all documentation:

1. `PROJECT.json` — `"status"` moves from `"shipped"` to `"published"`.
2. `PROJECT.json` — adds `"caseStudy": "https://brunojaamaa.dev/projects/oss-contributions"`
   to the `links` block.
3. `README.md` — adds one line under the install block:
   `Case study: [brunojaamaa.dev/projects/oss-contributions](...)`.

The URL is Bruno's own public portfolio. **Safe to publish.** The branch is
`main`, tracking `origin/main`, **ahead 1**.

## What is NOT in the dirty set, and why

`runs/queue.json` (**43 KB**), `runs/state.json` (**166 KB**) and the eleven per-run
artifacts (**~700 KB each**) all changed on the same run and none of them appear in
`git status`. They are covered by the `runs/*` ignore rule. `.cache/` grew too and is
ignored. That is the intended split: the ledger is committed evidence, the artifacts are
regenerable local state.

## The one thing that IS now stale

The README and `PROJECT.json` both lead with **594 candidates considered**. The current
`CANDIDATES.md` says **573**. The published README is therefore one scan behind its own
evidence file. That is cosmetic — `docs/evidence/scan-summary.json` is a committed snapshot
and is correctly labelled as one — but it is worth knowing before anyone quotes the number.
Logged in [[(Report) Gaps & Questions]].

## Related

[[(Note) Git History]] · [[(Note) Honest State]] · [[(Note) The Weekly Job]] ·
[[(Report) Gaps & Questions]]
