---
id: 71891c39-c713-4aee-87eb-d30143efa6c9
title: "Source Tree"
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

# Source Tree

**3,518 lines of TypeScript across 22 `src/` files, plus 1,964 lines of tests.** Nothing is
large. The biggest module is `scan/scan.ts` at 310 lines.

```
oss-contributions/
├── masterplan.md            790  the single source of truth for sequencing
├── README.md                348  public-facing, every number linked to a receipt
├── PLAYBOOK.md              416  GENERATED from watchlist.json, byte-compared in a test
├── CLAUDE.md                215  the agent contract
├── CHECKLIST.md             106  the human's pre-contribution checklist
├── AGENTS.md / GEMINI.md     33  identical copies of the agent contract stub
├── CANDIDATES.md                 GENERATED — the only output that matters ⚠️ DIRTY
├── PROJECT.json                  the machine-readable card the portfolio consumes
├── watchlist.json                12 repos × lane × policy × verifiedAt, + 3 exclusions
├── src/                     22 files, 3,518 lines
├── test/                    12 files, 213 tests
├── scripts/                 live-check.ts · signal-spread.ts · launchd/
├── segment/                 ccline.mjs · queue-segment.ts
├── templates/               VOICE.md · issue-bug · issue-prompt-submission · pr-description
├── docs/evidence/           6 committed receipts + a README
├── docs/media/              demo.svg
├── drafts/                  🔒 gitignored — 4 files, never published
└── runs/                    ledger.jsonl tracked; everything else ignored ⚠️ ledger DIRTY
```

## `src/` by size

| File | Lines | Role |
|---|---|---|
| `scan/scan.ts` | 310 | Scan orchestration: paginate, filter, drift-check |
| `score/signals.ts` | 278 | The eight scorers and the `WEIGHTS` table |
| `policy/schema.ts` | 270 | The `ContributionPolicy` type and its validation |
| `cli.ts` | 218 | commander wiring for `scan · queue · rules · doctor` |
| `github/client.ts` | 204 | Core REST fetch, paging, ETag handling |
| `github/governor.ts` | 197 | Rate spacing, backoff, budget reserve |
| `policy/playbook.ts` | 190 | The `PLAYBOOK.md` generator |
| `guard.ts` | 178 | **The read-only invariant** |
| `candidate.ts` | 173 | The normalised `Candidate` shape |
| `queue/write.ts` | 165 | The `CANDIDATES.md` writer |
| `doctor.ts` | 157 | Eight environment and wiring checks |
| `score/index.ts` | 134 | Cap, issue-lane floor, per-repo diversification |
| `github/atom.ts` | 116 | Zero-auth feed fallback — **dead**, HTTP 406 |
| `github/cache.ts` | 106 | On-disk ETag cache |
| `report/terminal.ts` | 102 | The terminal render |
| `report/style.ts` | 81 | Colour, TTY, `NO_COLOR` and `CI` detection |
| `scan/artifact.ts` | 75 | Per-run JSON artifact and pruning |
| `github/search.ts` | 74 | Throttled search supplement |
| `scan/state.ts` | 71 | First-seen tracking, drift SHAs |
| `queue/store.ts` | 62 | `runs/queue.json` read and write |
| `policy/load.ts` | 44 | Load and staleness-check the watchlist |
| `brand.ts` | 22 | The one name constant |

## Directories that are not source

| Directory | Size | Tracked | Why |
|---|---|---|---|
| `node_modules/` | 49 MB | no | 3 direct dependencies, 46 entries resolved |
| `.cache/` | 37 MB | no | ETag cache, 176 entries. Pruned to 30 days by each scan. |
| `runs/` | 7.4 MB | ledger only | 11 run artifacts at ~700 KB each, plus `queue.json`, `state.json`, `launchd.log` |
| `.git/` | 2.2 MB | — | 24 commits |
| `dist/` | 268 KB | no | `tsc` build output, produced by `npm run prepare` |
| `drafts/` | 36 KB | **no** | 🔒 Deliberately never published. See below. |
| `.claude/` `.codex/` `.cursor/` `.vscode/` | 32 KB | no | Local agent wiring, four files of which carried a bearer token until 2026-08-15 |

## `drafts/` — read the gitignore comment before touching it

Four files, all deliberately excluded from the public repo:

- `inspector-dev-intro.md` — a script for entering a maintainer community that can read
  this repo.
- `aethereum-contract-negotiation.md` — names unpublished products and private source paths.
- `mcp-sdk-2619/PR.md` — carries a home-directory path.
- `mcp-sdk-2619/fix.patch` — the prepared, unsubmitted fix for
  `modelcontextprotocol/typescript-sdk#2619`.

`ENGINEERPROMPT.md`, `DOCS-ENGINEERPROMPT.md` and `TODO-BRUNO.md` are in the same category:
present on disk, gitignored, described in the gitignore as *"personal career brief, not
project documentation"*. **They were not opened by the audit that built this vault.**

## Related

[[(Note) System Architecture]] · [[(Index) Complete File Inventory]] ·
[[(Report) Folder Audit]] · [[codebase-map-refresh]]
