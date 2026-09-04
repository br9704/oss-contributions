---
id: 643ce35a-7697-48d1-ae3f-1a74e274cdb3
title: "Complete File Inventory"
type: "index"
project: "OSS Contributions"
tags:
  - "#index"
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

# Complete File Inventory

**Every file in the repo except the four excluded directories.** Captured 2026-08-17.
**103 files.** Sizes in bytes. `node_modules/` (49 MB), `.cache/` (37 MB), `.git/` (2.2 MB)
and `dist/` (268 KB) are excluded with reasons in [[(Report) Folder Audit]].

Legend: ✅ tracked in git · 🔒 gitignored and **not opened** · ⚠️ dirty · 🤖 generated

## Root — 24 files

| Bytes | File | |
|---|---|---|
| 58,206 | `masterplan.md` | ✅ |
| 47,963 | `package-lock.json` | ✅ |
| 21,785 | `README.md` | ✅ |
| 20,285 | `PLAYBOOK.md` | ✅ 🤖 |
| 19,912 | `watchlist.json` | ✅ |
| 15,855 | `CANDIDATES.md` | ✅ 🤖 ⚠️ |
| 13,038 | `CLAUDE.md` | ✅ |
| 10,703 | `ENGINEERPROMPT.md` | 🔒 |
| 10,244 | `.DS_Store` | — |
| 9,826 | `TODO-BRUNO.md` | 🔒 |
| 9,621 | `DOCS-ENGINEERPROMPT.md` | 🔒 |
| 7,988 | `PROJECT.json` | ✅ |
| 4,730 | `CHECKLIST.md` | ✅ |
| 3,829 | `AGENTS.md` | ✅ |
| 3,829 | `GEMINI.md` | ✅ byte-identical to `AGENTS.md` |
| 1,719 | `.gitignore` | ✅ 57 lines |
| 1,237 | `package.json` | ✅ |
| 1,069 | `LICENSE` | ✅ MIT |
| 656 | `tsconfig.json` | ✅ |
| 557 | `OBSIDIANLOG.md` | — written by the hub's logger |
| 405 | `.mcp.json` | 🔒 held a bearer token until 2026-08-15 |
| 289 | `tsconfig.build.json` | ✅ |
| 243 | `opencode.json` | 🔒 held a bearer token until 2026-08-15 |
| 157 | `vitest.config.ts` | ✅ |

## `src/` — 22 files, 148 KB

| Bytes | File |
|---|---|
| 11,273 | `src/scan/scan.ts` |
| 10,727 | `src/score/signals.ts` |
| 10,700 | `src/policy/schema.ts` |
| 8,103 | `src/cli.ts` |
| 7,264 | `src/github/governor.ts` |
| 6,971 | `src/queue/write.ts` |
| 6,951 | `src/policy/playbook.ts` |
| 6,868 | `src/github/client.ts` |
| 5,988 | `src/doctor.ts` |
| 5,914 | `src/guard.ts` |
| 5,602 | `src/candidate.ts` |
| 5,064 | `src/score/index.ts` |
| 3,999 | `src/github/atom.ts` |
| 3,951 | `src/report/terminal.ts` |
| 3,364 | `src/github/cache.ts` |
| 2,793 | `src/github/search.ts` |
| 2,638 | `src/scan/artifact.ts` |
| 2,589 | `src/scan/state.ts` |
| 2,321 | `src/report/style.ts` |
| 2,149 | `src/queue/store.ts` |
| 1,685 | `src/policy/load.ts` |
| 692 | `src/brand.ts` |

All ✅ tracked.

## `test/` — 12 files, 104 KB

| Bytes | File |
|---|---|
| 11,115 | `test/score.test.ts` |
| 8,909 | `test/github.test.ts` |
| 8,529 | `test/queue.test.ts` |
| 7,288 | `test/candidate.test.ts` |
| 6,801 | `test/scan.test.ts` |
| 6,213 | `test/policy.test.ts` |
| 5,756 | `test/doctor.test.ts` |
| 4,779 | `test/templates.test.ts` |
| 4,440 | `test/guard.test.ts` |
| 4,432 | `test/prune.test.ts` |
| 4,362 | `test/segment.test.ts` |
| 1,481 | `test/style.test.ts` |

All ✅ tracked.

## `scripts/`, `segment/`, `templates/` — 10 files

| Bytes | File | |
|---|---|---|
| 4,072 | `scripts/live-check.ts` | ✅ |
| 2,539 | `scripts/launchd/install.sh` | ✅ |
| 2,404 | `scripts/signal-spread.ts` | ✅ |
| 2,001 | `scripts/launchd/dev.jaamaa.ossq.plist` | ✅ |
| 3,250 | `segment/queue-segment.ts` | ✅ |
| 2,476 | `segment/ccline.mjs` | ✅ |
| 3,348 | `templates/VOICE.md` | ✅ |
| 2,838 | `templates/pr-description.md` | ✅ |
| 2,557 | `templates/issue-prompt-submission.md` | ✅ |
| 2,096 | `templates/issue-bug.md` | ✅ |

## `docs/` — 8 files

| Bytes | File | |
|---|---|---|
| 4,178 | `docs/media/demo.svg` | ✅ |
| 3,305 | `docs/evidence/scan-summary.json` | ✅ |
| 2,783 | `docs/evidence/signal-spread.txt` | ✅ |
| 2,575 | `docs/evidence/exclusions.json` | ✅ |
| 2,319 | `docs/evidence/test-run.txt` | ✅ |
| 2,187 | `docs/evidence/live-check.txt` | ✅ |
| 1,785 | `docs/evidence/README.md` | ✅ |
| 864 | `docs/evidence/ledger.jsonl` | ✅ |

## `runs/` — 15 files, 7.4 MB

| Bytes | File | |
|---|---|---|
| 988 | `runs/ledger.jsonl` | ✅ ⚠️ **dirty**, 8 lines |
| 166,004 | `runs/state.json` | 🔒 ignored |
| 43,153 | `runs/queue.json` | 🔒 ignored |
| 0 | `runs/launchd.log` | 🔒 ignored |
| 732,672 | `runs/2026-08-14T12-57-22-178Z.json` | 🔒 ignored |
| 720,545 | `runs/2026-08-14T12-58-13-061Z.json` | 🔒 |
| 720,545 | `runs/2026-08-14T13-03-45-717Z.json` | 🔒 |
| 720,545 | `runs/2026-08-14T13-04-17-354Z.json` | 🔒 |
| 720,545 | `runs/2026-08-14T13-06-13-417Z.json` | 🔒 |
| 719,888 | `runs/2026-08-14T13-12-35-437Z.json` | 🔒 |
| 719,888 | `runs/2026-08-14T13-15-36-545Z.json` | 🔒 |
| 719,887 | `runs/2026-08-14T13-18-13-234Z.json` | 🔒 |
| 714,671 | `runs/2026-08-15T09-06-46-666Z.json` | 🔒 |
| 699,361 | `runs/2026-08-16T23-13-25-588Z.json` | 🔒 the run that made the tree dirty |
| 374,535 | `runs/2026-08-14T12-55-17-889Z.json` | 🔒 partial first run |

**11 run artifacts**, one below the 12-artifact retention cap.

## `drafts/` — 4 files, 36 KB · 🔒 NOT OPENED

| Bytes | File |
|---|---|
| 16,308 | `drafts/mcp-sdk-2619/fix.patch` — the prepared, unsubmitted fix |
| 6,364 | `drafts/aethereum-contract-negotiation.md` |
| 4,803 | `drafts/mcp-sdk-2619/PR.md` |
| 3,175 | `drafts/inspector-dev-intro.md` |

## Agent config — 8 files · 🔒 NOT OPENED

| Bytes | File |
|---|---|
| 3,962 | `.cursor/rules/aethereum.mdc` |
| 1,931 | `.claude/settings.json` |
| 543 | `.cursor/hooks.json` |
| 522 | `.codex/hooks.json` |
| 223 | `.vscode/mcp.json` |
| 205 | `.claude/settings.local.json` |
| 204 | `.cursor/mcp.json` |
| 156 | `.codex/config.toml` |

## `.github/` — 1 file

| Bytes | File | |
|---|---|---|
| 1,713 | `.github/workflows/ci.yml` | ✅ |

## Coverage

Every directory in the repo appears above or in the excluded list in
[[(Report) Folder Audit]]. **71 files are tracked in git**; the rest are ignored, generated
or machine-local.

## Related

[[(Report) Folder Audit]] · [[(Note) Source Tree]] · [[vault-audit]]
