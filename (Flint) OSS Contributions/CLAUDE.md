# CLAUDE.md — Agent Bootstrap

**You are working inside the `(Flint) OSS Contributions` vault — the knowledge vault for
`ossq`.**

This vault is not the codebase. The codebase is the tree one level up, at
`/Users/brunojaamaa/Desktop/oss-contributions`. Resolve it properly rather than hardcoding
the path:

```bash
flint resolve codebase "OSS Contributions"
```

## What ossq is, in one line

A local, read-only CLI plus a weekly launchd job that scans **12 hand-curated open-source
repos**, scores their open issues against Bruno's actual skills, and writes a capped
10-item review queue to `CANDIDATES.md` — and is structurally incapable of writing to
GitHub.

## Read this first

**`Mesh/(System) Flint Init.md`** — the workspace contract. What is where, the conventions,
and the safety rules. Read it before you write anything.

## Then

1. `Mesh/(Report) Project Summary.md` — one page, the whole project.
2. `Mesh/(Map) Master Map.md` — the graph and the "start here if you want to…" list.
3. The numbered section index you need: `00 Overview`, `10 Architecture`, `20 Codebase
   Map`, `30 Setup & Run`, `40 Data & Integrations`, `50 Decisions & ADRs`,
   `60 Roadmap, Tasks & Ideas`, `70 Ops, Deploy & Env`, `80 Testing & Quality`,
   `90 Reference`.

## Order of trust

`masterplan.md` in the repo, then `CLAUDE.md` in the repo, then this vault. And above all
three, the code.

## 🔴 Three things to know before you touch anything

1. **The repo is PUBLIC.** `github.com/br9704/oss-contributions`. Pushing publishes.
2. **There are 2 dirty files and 1 unpushed commit**, and they exist in exactly one copy on
   this machine. `Mesh/00 Overview/(Note) Uncommitted Work.md` describes them precisely.
   Do not commit, push or discard them.
3. **The guard is the product.** `src/guard.ts` plus 23 tests make the tool incapable of any
   HTTP method that is not GET or HEAD. If `test/guard.test.ts` ever fails, nothing else in
   the repo matters.

## Hard rules

- **Read-only outside this vault.** No `git commit`, `push`, `stash`, `checkout`, `reset`,
  `clean` or `rebase` in `/Users/brunojaamaa/Desktop/oss-contributions`.
- **Never run `ossq scan`** to look at the queue. It writes files and hits live GitHub. Use
  `ossq queue`, which reads one local file.
- **Never open** `.env*`, `*.pem`, `*.key`, `.mcp.json`, `.cursor/mcp.json`,
  `.vscode/mcp.json` or `opencode.json`. Names only, never values.
- **REPO WINS OVER NOTE.** If a note here and the code disagree, the code is right and the
  note gets fixed. Edit the fact, do not rewrite the note.
- **Tag list items must be quoted** in frontmatter: `- "#note"`. An unquoted `#` starts a
  YAML comment and silently empties the tag list.
- **Every new note gets a fresh lowercase UUID**: `uuidgen | tr 'A-Z' 'a-z'`.
- **Log material actions** with
  `node "/Users/brunojaamaa/Desktop/Main Vault/Main/Shards/tools/obsidianlog.mjs"`.
- Run `flint sync` after adding notes.

## Repeatable jobs

`Shards/project/` holds five: `codebase-map-refresh`, `changelog-from-git`,
`onboarding-guide`, `vault-audit`, `adr-writer`.

Up: `Mesh/(Guide) BRUNO HQ.md` → the hub at `/Users/brunojaamaa/Desktop/Main Vault/Main`.
