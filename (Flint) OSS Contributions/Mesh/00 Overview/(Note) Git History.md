---
id: 088ad360-8266-46d4-a9ad-6a868c1b039e
title: "Git History"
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

# Git History

**24 commits, one branch, two days.** 2026-08-14 to 2026-08-15. Every commit is Bruno
Jaamaa. There has never been a second branch, a merge or a tag.

| | |
|---|---|
| Branch | `main`, tracking `origin/main`, **ahead 1** |
| Remote | `https://github.com/br9704/oss-contributions.git` ⚠️ **PUBLIC** |
| Commits | **24** |
| First | `7814a0e` 2026-08-14 — Sprint 0: constitution, masterplan, and a typechecking scaffold |
| Last | `0d0963c` 2026-08-15 — docs: link the case study on brunojaamaa.dev ⚠️ **unpushed** |
| Working tree | ⚠️ dirty — `CANDIDATES.md`, `runs/ledger.jsonl` |

## The full log

The commit messages are unusually informative — most state what the sprint *found* rather
than what it added, which makes the log a readable defect history.

**Day 1 — 2026-08-14, the engine (15 commits)**

| SHA | Message |
|---|---|
| `7814a0e` | Sprint 0: constitution, masterplan, and a typechecking scaffold |
| `73c1bab` | Sprint 1: contribution policy as typed, sourced, dated data |
| `15d0c5d` | Sprint 2: read-only by construction, inside the real rate limits |
| `55afe83` | Sprint 3: the scan, and the discovery that one page starves the best repos |
| `f27130d` | Sprint 4: eight explainable signals, and a cap that means it |
| `48a285d` | Sprint 5: the queue, and two things the live output caught |
| `d4576a5` | Sprint 6: the queue becomes ambient |
| `5866785` | Sprint 7: the weekly job, authored but not installed |
| `652b377` | Sprint 8: measured the signals, and found the atom fallback is dead |
| `965e67b` | Sprint 9: the assets for the half the agent cannot do |
| `f07352a` | Sprint 10 staged: HANDOFF.md, and the reason it is not executed |
| `1a09043` | Sprint 10: worked to the boundary, and recorded where it actually is |
| `b5dbfb5` | Paired on typescript-sdk#2619: reproduced, tested, fixed -- not submitted |
| `520c7bb` | Draft the #inspector-dev introduction; masterplan has no unchecked tasks left |

**Day 2 — 2026-08-15, documentation and the public push (10 commits)**

| SHA | Message |
|---|---|
| `85043d7` | Sprint D: the docs pass, and the four defects it exposed |
| `1b8fdce` | Sprint D: README and PROJECT.json |
| `6a2fb07` | Sprint D: record the drift detector firing for real |
| `892ee1c` | Do not publish drafts/ or the local agent MCP wiring |
| `e7c15c3` | The weekly job is installed, so say so |
| `a48419f` | Do not publish the local agent hook wiring |
| `0821a39` | The statusline segment was only fail-soft where ccline was installed |
| `66538e3` | Sprint D: the CI check found the invariant had never held |
| `33a3a0d` | chore: untrack machine-local and agent config |
| `0d0963c` | docs: link the case study on brunojaamaa.dev ⚠️ **unpushed** |

## What the day-2 log tells you

Four of day two's ten commits are about **what must not be published**. `892ee1c`, `a48419f`
and `33a3a0d` progressively widen `.gitignore` to cover `drafts/`, `.mcp.json`,
`opencode.json`, `.cursor/`, `.vscode/mcp.json`, `.claude/`, `.codex/`, the two personal
engineer briefs and `TODO-BRUNO.md`. That is the repo being made safe for public eyes in
real time, and it is why `.gitignore` is **57 lines** with a comment on nearly every rule.

`0821a39` and `66538e3` are the same defect twice: the ccline statusline segment had only
ever been fail-soft on a machine where its peer dependency was installed. CI on a clean
runner failed immediately, because a static `import` of a missing module is an uncatchable
resolution failure that exits 1 with a stack trace on stderr. Every import in the segment is
now dynamic and inside the try.

## Related

[[(Note) Uncommitted Work]] · [[(Note) Locked Decisions]] · [[changelog-from-git]] ·
[[(Note) Honest State]]
