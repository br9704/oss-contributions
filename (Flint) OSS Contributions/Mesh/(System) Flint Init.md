---
id: b5d0571b-f762-4169-b94e-b687bae416bd
title: "Flint Init"
type: "system"
project: "OSS Contributions"
tags:
  - "#system"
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

# Flint Init

**This is the knowledge vault for `ossq`, not the codebase.** The code is the tree one
level up at `/Users/brunojaamaa/Desktop/oss-contributions`, and this vault sits inside it
as `(Flint) OSS Contributions/`. Everything here describes that repo. Nothing here builds
it.

Resolve the code properly rather than hardcoding a path:

```bash
flint resolve codebase "OSS Contributions"
```

## The contract

| | |
|---|---|
| Registered Flint name | `OSS Contributions` |
| Vault path | `/Users/brunojaamaa/Desktop/oss-contributions/(Flint) OSS Contributions` |
| Codebase | `/Users/brunojaamaa/Desktop/oss-contributions` |
| Codebase reference | fulfilled, `flint reference list` shows a green tick |
| Hub | `BRUNO HQ` at `/Users/brunojaamaa/Desktop/Main Vault/Main` |
| Project log | `/Users/brunojaamaa/Desktop/oss-contributions/OBSIDIANLOG.md` |
| Cluster | `personal` |

## Where things go

| Folder | What lives there |
|---|---|
| `Mesh/` | Every note. The only place you write prose. |
| `Mesh/00` to `Mesh/90` | Ten numbered sections. Each carries an `(Index)` note listing its own contents. |
| `Sources/` | Read-only material pulled in from elsewhere. Indexed by [[(Index) Sources]]. |
| `Media/` | Images and binaries. See [[(Note) Media]]. |
| `Exports/` | Anything generated for an audience outside the vault. See [[(Note) Exports]]. |
| `Shards/` | Repeatable jobs. `Shards/project/` holds the five written for this repo. |
| `Workspace/` | Scratch. Nothing durable. |

## Which shards apply

`Shards/project/` carries [[codebase-map-refresh]] · [[changelog-from-git]] ·
[[onboarding-guide]] · [[vault-audit]] · [[adr-writer]]. The Flint and Orbh kernel shards
were installed by `flint init` and are not project-specific.

## Session start path

**Master Map → the section Index → the note.** Do not read the whole vault.

[[(Map) Master Map]] → [[(Index) 00 Overview]] → [[(Note) What ossq Is]] is the fastest
route to competence. If you only have one minute, read [[(Report) Project Summary]].

## Naming, without exceptions

Every file is `(Type) Name.md`. Types in use: `(System)`, `(Dashboard)`, `(Plan)`,
`(Notepad)`, `(Note)`, `(Report)`, `(Task)`, `(Index)`, `(Map)`, `(Guide)`. No new types.

Every note carries frontmatter with a fresh lowercase UUID:

```bash
uuidgen | tr 'A-Z' 'a-z'
```

Required keys: `id`, `title`, `type`, `project`, `tags`, `status`, `created`, `updated`,
plus `source_path` wherever the note describes something on disk.

**Tag list items are quoted.** `- "#note"`, never `- #note`. An unquoted hash starts a YAML
comment and silently empties the entire tag list, so a note loses every tag without any
error.

Wikilinks carry the full `(Type) Name` and are never aliased. Lists of links are joined
with a space, a middle dot and a space.

## Safety rules

1. **Read-only outside this vault.** Never `git commit`, `git push`, `git stash`,
   `git checkout`, `git reset`, `git clean` or `git rebase` in the repo. Read-only git
   only: `log`, `show`, `status`, `branch`, `diff`.
2. ⚠️ **The repo has uncommitted work that exists in one copy on this machine.** Two dirty
   files and one unpushed commit. They are described exactly in
   [[(Note) Uncommitted Work]]. Do not commit them, do not push them, do not discard them.
3. ⚠️ **The remote is PUBLIC.** `github.com/br9704/oss-contributions`. Anything pushed is
   published to the world, and this repo is read by open-source maintainers whose good
   opinion is the whole point of the project.
4. **Never open** `.env*`, `*.pem`, `*.key`, `.mcp.json`, `.cursor/mcp.json`,
   `.vscode/mcp.json` or `opencode.json`. Four of those carried a live Aethereum bearer
   token until 2026-08-15 and now read it from the environment. Record variable names
   only, never values. See [[(Note) External Services]].
5. **Never copy large files in.** `.cache/` is **37 MB** and `runs/` is **7.4 MB**. Link by
   absolute path in `source_path:`.
6. **REPO WINS OVER NOTE.** If a note here and the code disagree, the code is right and the
   note gets fixed. Edit the fact, do not rewrite the note.
7. **Never run `ossq scan`** from a documentation session. It writes `CANDIDATES.md`,
   appends to `runs/ledger.jsonl` and hits the live GitHub API. Reading the queue is
   `ossq queue`, which is offline.
8. Log material actions with the shared writer. See [[(Guide) BRUNO HQ]].
9. Run `flint sync` after adding notes.

## Start

[[(Map) Master Map]] · [[(Report) Project Summary]] · [[(Guide) BRUNO HQ]]
