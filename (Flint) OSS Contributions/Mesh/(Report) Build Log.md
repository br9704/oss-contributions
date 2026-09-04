---
id: 43eedab0-6b74-40df-86a0-b81c66de1fe0
title: "Build Log"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/(Flint) OSS Contributions"
---

# Build Log

**Built 2026-08-17 by `claude:subagent-ossq` as part of BRUNO HQ phase 2.** Read-only audit,
then a vault. Nothing in the repo was modified except `OBSIDIANLOG.md`, which is written only
by the shared logger.

## What was done, in order

1. **Safety scan.** `find -flags +dataless` returned **0**. The whole tree was safely
   readable, so no `❓ unreadable` status was needed anywhere.
2. **Read-only git audit.** `status`, `branch -vv`, `log`, `show --stat 0d0963c`,
   `diff`, `ls-files`, `check-ignore`. No destructive command was run at any point.
3. **Source audit.** `README.md`, `CLAUDE.md`, `PROJECT.json`, `package.json`,
   `watchlist.json`, `masterplan.md` headings and its Sprint 10 / backlog / amendments
   sections, `src/guard.ts` in full, `src/score/signals.ts` weights, `.gitignore`,
   `.github/workflows/ci.yml`, `scripts/launchd/dev.jaamaa.ossq.plist`, and
   `docs/evidence/test-run.txt`.
4. **External state check.** `launchctl list | grep ossq` and `ls ~/Library/LaunchAgents/`,
   both read-only, to establish whether the weekly job was really installed.
5. **`flint init "OSS Contributions"`**, `flint sync`, `flint reference codebase`.
6. **45 notes written**, then `flint sync` again.
7. **Programmatic verification.** A script, not a vibe check. Results below.

## Assumptions and how they were resolved

| Assumption | Resolved by |
|---|---|
| "The name suggests tracking OSS contributions" | **Confirmed and sharpened.** It is a triage and shortlisting engine whose defining property is that it *cannot* contribute. `package.json` `description`, `README.md`, `src/guard.ts`. |
| "`runs/ledger.jsonl` + `CANDIDATES.md` suggests an automated pipeline" | **Confirmed.** A launchd job, `dev.jaamaa.ossq`, Monday 09:00 local, verified installed via `launchctl list` with last exit **0**. |
| The dirty files might be half-finished manual edits | **Disproved.** Both are machine output from the 2026-08-17 09:13 local run. The timestamps in the diff match the ledger line exactly. |
| The repo might contain a live secret | **Checked and not opened.** Four agent-config files carried a bearer token until 2026-08-15; all are gitignored and were left unopened. Names and locations recorded, no values. |
| `flint resolve` might not exist in this CLI version | **It exists.** See deviations. |

## Deviations from the vault brief

| # | Deviation | Why |
|---|---|---|
| 1 | The brief warned that `flint resolve` **does not exist** in this CLI version. **It does.** `flint resolve codebase "MCP Audit"` returns a path and a worktree list on 0.6.0-dev.21. The Flint Init and CLAUDE.md here both use it. | Verified against the binary, per the brief's instruction to adapt to what it actually offers. |
| 2 | The brief's sequence is `flint reference codebase <name>` → `flint fulfill codebase <name> <path>`. In 0.6.0-dev.21 the signature is `flint reference codebase <name> <path>` and it **fulfils in one call** — output reads `Sync: Completed` and `flint reference list` shows a green tick. `flint fulfill` was never needed. | Matches the prior agent's finding recorded in the brief. |
| 3 | Added an **eleventh** file to the standard set: `Mesh/00 Overview/(Note) Uncommitted Work.md`. | The task specifically required documenting the 2 dirty files and 1 unpushed commit precisely. It earns its own note rather than a paragraph. |
| 4 | Added `adr-writer` to `Shards/project/`, giving **five** shards rather than four. | The brief allows it for larger projects. This one carries seven locked decisions and six masterplan amendments. |
| 5 | `Sources/`, `Media/` and `Exports/` are **index notes only**, with nothing copied in. | Brief rule 4: do not copy big files. The repo is 97 MB and every source is one directory up. |
| 6 | Eleven files were **deliberately not read**: `ENGINEERPROMPT.md`, `DOCS-ENGINEERPROMPT.md`, `TODO-BRUNO.md`, four under `drafts/`, and four agent-config files. | Brief rule 3 on secrets and the repo's own `.gitignore` comments, which describe them as personal briefs and token-bearing config. Their **existence and purpose** are recorded; their contents are not. |
| 7 | `status: active` rather than `shipped`, and `health: amber` rather than `green`. | Brief rule: status labels must be true even when a truer label is less flattering. The engine is finished, but the working tree is dirty, a commit is unpushed, and the core hypothesis is unvalidated. |
| 8 | `flint sync` prints `report orphan name=project` for `Shards/project/`. Left as is. | The directory is not declared in `flint.toml`'s `[shards].installed` list, which only holds remote-backed kernel shards. The sibling vault `(Flint) MCP Audit` has the same structure and the same message. The five shard notes are reachable from [[(Map) Master Map]] and [[(System) Flint Init]]. |
| 9 | The symlink `Main Vault/Main/Workspace/Vaults/OSS Contributions` was **not created**. | It is a write into the hub vault, which brief rule 1 makes off-limits. All 21 existing symlinks were created in timed batches by the orchestrator rather than by the phase-2 agents. Flagged in the return. |

## The tree

```
(Flint) OSS Contributions/
├── CLAUDE.md
├── Exports/(Note) Exports.md
├── Media/(Note) Media.md
├── Sources/(Index) Sources.md
├── Shards/project/
│   ├── adr-writer.md
│   ├── changelog-from-git.md
│   ├── codebase-map-refresh.md
│   ├── onboarding-guide.md
│   └── vault-audit.md
└── Mesh/
    ├── (System) Flint Init.md
    ├── (Map) Master Map.md
    ├── (Guide) BRUNO HQ.md
    ├── (Report) Project Summary.md
    ├── (Report) Folder Audit.md
    ├── (Report) Gaps & Questions.md
    ├── (Report) Build Log.md
    ├── (Index) Complete File Inventory.md
    ├── 00 Overview/          (Index) + What ossq Is · Honest State · Uncommitted Work · Git History
    ├── 10 Architecture/      (Index) + System Architecture · The Guard · The Scoring Model
    ├── 20 Codebase Map/      (Index) + Source Tree
    ├── 30 Setup & Run/       (Index) + Install and Run · Command Surface
    ├── 40 Data & Integrations/ (Index) + Data Models · External Services
    ├── 50 Decisions & ADRs/  (Index) + Locked Decisions
    ├── 60 Roadmap, Tasks & Ideas/ (Index) + Roadmap and Owner Gates
    ├── 70 Ops, Deploy & Env/ (Index) + The Weekly Job · CI and Publishing
    ├── 80 Testing & Quality/ (Index) + Test Suite
    └── 90 Reference/         (Index) + The Watchlist · Repo Documentation Map
```

`Z0 Archive` was **dropped** — the repo is three days old and has nothing archived. The
brief permits dropping sections that would be empty.

## Verification results

Script: `verify-vault.mjs`, run against the vault and the repo. It walks every `.md`
excluding `.obsidian/`, the Flint and Orbh kernel shards, `Mesh/Metadata/` and `Mesh/Main/`,
which are CLI scaffolding rather than project notes.

```
notes:      45
tag items:  270
repo dirs:  17 (.cache, .claude, .codex, .cursor, .git, .github, .vscode, dist,
                docs, drafts, node_modules, runs, scripts, segment, src,
                templates, test)
errors:     0
```

| Assertion | Result |
|---|---|
| Broken wikilinks | **0** — every target resolves, with `(Map) BRUNO HQ` allowlisted as a deliberate cross-vault link |
| Aliased wikilinks | **0** — every link carries the full `(Type) Name` |
| Orphan notes | **0** — every note has at least one inbound link; `(Map) Master Map` is the root |
| Frontmatter parses | **45 / 45** |
| Required keys present | **45 / 45** — `id`, `title`, `type`, `project`, `tags`, `status`, `created`, `updated` |
| Tag list items quoted | **270 / 270** |
| `status` in vocabulary | **45 / 45** |
| `health` in `{green, amber, red}` | ✅ `amber` |
| Repo folder coverage | **17 / 17** repo directories appear in [[(Report) Folder Audit]], each either documented or listed as excluded with a reason |

## What could not be verified

- **The eleven unopened files.** Their contents are unknown by design. If any carries
  project state, a human has to surface it. Logged as gap 12 in
  [[(Report) Gaps & Questions]].
- **Whether the Aethereum token was actually rotated.** The repo says purged from history
  and to treat it as burned; rotation is still listed as open. Not checkable from here.
- **Whether the heuristic works.** Nobody can verify that yet. That is the project's own
  stated position, not a limit of this audit.
- **The live remote's exact push state.** `git branch -vv` reports `ahead 1` against the
  cached `origin/main` ref. No `git fetch` was run, since the brief's read-only list does
  not include it.

## Related

[[(Report) Folder Audit]] · [[(Report) Gaps & Questions]] · [[vault-audit]] ·
[[(Map) Master Map]]
