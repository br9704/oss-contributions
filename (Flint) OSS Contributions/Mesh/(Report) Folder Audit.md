---
id: 878c217e-fc65-4e25-98ce-bf92345199c9
title: "Folder Audit"
type: "report"
project: "OSS Contributions"
tags:
  - "#report"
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

# Folder Audit

**Every folder in `/Users/brunojaamaa/Desktop/oss-contributions`, recursively.** Read-only
audit, 2026-08-17. **97 MB** total, of which **86 MB** is `node_modules` and `.cache`.
**Zero dataless iCloud files** — `find -flags +dataless` returned 0, so the whole tree was
safely readable.

**24 files at the root, 25 directories including nested ones.**

## Root

| | |
|---|---|
| Path | `/Users/brunojaamaa/Desktop/oss-contributions` |
| Purpose | The `ossq` monorepo-of-one: a read-only OSS contribution triage CLI |
| Files at root | **24** |
| Modified | 2026-08-14 to 2026-08-17 |
| Category | coding |

**Top files.** `masterplan.md` (58 KB, 790 lines, the sequencing source of truth) ·
`README.md` (21 KB, public-facing) · `PLAYBOOK.md` (20 KB, generated) · `watchlist.json`
(19 KB, the policy data) · `CANDIDATES.md` (15 KB, ⚠️ dirty, generated) · `CLAUDE.md`
(13 KB, the agent contract) · `PROJECT.json` (7.9 KB, the portfolio card) · `package.json`
(1.2 KB) · `.gitignore` (1.7 KB, 57 lines, a comment on nearly every rule) · `LICENSE`
(MIT).

**Flags.** `AGENTS.md` and `GEMINI.md` are **byte-identical duplicates** at 3,829 bytes
each. Deliberate, not dead: they are the same contract under the two filenames different
agent runtimes look for.

## `src/` — 22 files, 148 KB, 3,518 lines

The whole engine. Six subdirectories, none deeper than one level.

| Subdirectory | Files | What |
|---|---|---|
| `src/` root | 5 | `brand.ts` · `candidate.ts` · `cli.ts` · `doctor.ts` · `guard.ts` |
| `src/github/` | 5 | `atom.ts` · `cache.ts` · `client.ts` · `governor.ts` · `search.ts` |
| `src/policy/` | 3 | `load.ts` · `playbook.ts` · `schema.ts` |
| `src/queue/` | 2 | `store.ts` · `write.ts` |
| `src/report/` | 2 | `style.ts` · `terminal.ts` |
| `src/scan/` | 3 | `artifact.ts` · `scan.ts` · `state.ts` |
| `src/score/` | 2 | `index.ts` · `signals.ts` |

**Dead code flag.** `src/github/atom.ts` (116 lines) is wired, unit-tested and functionally
**dead** — GitHub returns HTTP 406 for `issues.atom`. Kept deliberately: it costs nothing
and would resume working if GitHub restored the feed. It now reports why it failed rather
than returning an empty list. Full detail in [[(Note) Honest State]].

**Cross-folder dependency.** Every module that reaches the network depends on
`src/guard.ts`. That is the point.

## `test/` — 12 files, 104 KB, 1,964 lines, 213 tests

Mirrors `src/` one-to-one plus `prune.test.ts` and `segment.test.ts`. Zero network calls.
Detail in [[(Note) Test Suite]].

## `scripts/` — 4 files, 16 KB

`live-check.ts` (90 lines) and `signal-spread.ts` (55 lines) are the two measurement scripts
that run against reality rather than fixtures. `launchd/` holds
`dev.jaamaa.ossq.plist` and `install.sh`. Both scripts are npm entry points and both sat
outside the typecheck until Sprint D widened `tsconfig.json`.

## `segment/` — 2 files, 8 KB

`ccline.mjs` (59 lines) and `queue-segment.ts` (87 lines). The ccline statusline segment.
Every import is dynamic and inside a try, because a static import of a missing peer
dependency is an uncatchable resolution failure. Never touches the network in its render
path, asserted by the guard's call counter.

## `templates/` — 4 files, 16 KB

`VOICE.md` · `issue-bug.md` · `issue-prompt-submission.md` · `pr-description.md`. Tested
against the watchlist by `test/templates.test.ts`, so a disclosure requirement cannot
quietly fall out.

## `docs/` — 8 files, 36 KB

`docs/evidence/` (7 files, 28 KB) holds the six committed receipts plus a README explaining
them. `docs/media/` holds `demo.svg`. ⚠️ The evidence is a **snapshot from 2026-08-15** and
the live `CANDIDATES.md` has since moved from 594 to 573 considered.

## `runs/` — 15 files, 7.4 MB · ⚠️ mostly untracked

| File | Size | Tracked |
|---|---|---|
| `ledger.jsonl` | 988 B, 8 lines | ✅ **yes** — the evidence every README number points at. ⚠️ **dirty**. |
| `queue.json` | 43 KB | no |
| `state.json` | 166 KB | no |
| 11 × `<iso>.json` | ~700 KB each | no. Newest 12 kept, older pruned. |
| `launchd.log` | 0 B | no |

`.gitignore` carries `runs/*` then `!runs/ledger.jsonl`, with a comment explaining exactly
why that one exception exists.

## `drafts/` — 4 files, 36 KB · 🔒 gitignored, NOT OPENED

`inspector-dev-intro.md` · `aethereum-contract-negotiation.md` · `mcp-sdk-2619/PR.md` ·
`mcp-sdk-2619/fix.patch`. The gitignore comment states why each is excluded: a maintainer
community script, unpublished product names and private paths, and a home-directory path.
**No file in this directory was opened by this audit.**

## `.github/` — 1 file, 4 KB

`workflows/ci.yml`. Six steps. Detail in [[(Note) CI and Publishing]].

## Agent config — 7 files across 4 directories, 32 KB · 🔒 NOT OPENED

| Directory | Files |
|---|---|
| `.claude/` | `settings.json` · `settings.local.json` |
| `.codex/` | `config.toml` · `hooks.json` |
| `.cursor/` | `mcp.json` · `hooks.json` · `rules/aethereum.mdc` |
| `.vscode/` | `mcp.json` |

⚠️ Four of these — `.mcp.json` (root), `opencode.json` (root), `.cursor/mcp.json`,
`.vscode/mcp.json` — carried a **live Aethereum bearer token** until 2026-08-15. All are
gitignored and now read the token from the environment. **None were opened.** See
[[(Note) External Services]].

## Excluded from the audit, with reasons

| Directory | Size | Why excluded |
|---|---|---|
| `node_modules/` | **49 MB** | Brief exclusion. 3 direct dependencies, 46 resolved entries. Regenerable from `package-lock.json`. |
| `.cache/` | **37 MB** | Brief exclusion. 176 ETag cache entries, regenerable, pruned to 30 days by each scan. |
| `.git/` | 2.2 MB | Brief exclusion — internals. History is summarised in [[(Note) Git History]]. |
| `dist/` | 268 KB | Brief exclusion. `tsc` output, regenerable via `npm run build`. |

**Nothing matching `*silmu*` or `_secrets/` exists in this tree.**

## Duplicate, dead and abandoned

| Finding | Verdict |
|---|---|
| `AGENTS.md` = `GEMINI.md`, byte-identical | **Intentional.** Two filenames, two agent runtimes, one contract. |
| `src/github/atom.ts` | **Dead but deliberate.** Documented as such. |
| `runs/launchd.log`, 0 bytes | **Healthy.** The weekly job writes nothing on success. |
| `HANDOFF.md` | **Missing.** Referenced four times in `masterplan.md`, never existed on disk or in git. |
| Abandoned code | **None found.** Zero TODO/FIXME/XXX/HACK across `src`, `test`, `scripts`, `segment`. |

## Related

[[(Index) Complete File Inventory]] · [[(Note) Source Tree]] · [[(Report) Gaps & Questions]] ·
[[(Report) Build Log]]
