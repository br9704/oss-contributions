---
id: 8e55cf83-c09b-401a-9308-aaf664223557
title: "Install and Run"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/package.json"
---

# Install and Run

**Three dependencies, one prerequisite, and a `gh` login.** There is no database, no server
and no deploy.

```bash
git clone https://github.com/br9704/oss-contributions && cd oss-contributions
npm install
npm run ossq -- doctor          # check the wiring before scanning
npm run ossq -- scan            # requires gh auth login
```

## Prerequisites

| | |
|---|---|
| Node | **≥ 22.18** in practice. `package.json` `engines` says `>=22.18.0`. |
| `gh` | GitHub CLI, authenticated. The token is read from the `gh` keyring at scan time. |
| Nothing else | No `.env` file exists or is needed. See [[(Note) External Services]]. |

⚠️ **The Node floor moved and the docs lag.** `masterplan.md` and `CLAUDE.md` in the repo
both say "Node ≥ 20" in their locked-decisions sections. The real floor is **22.18**,
because the statusline segment and the launchd job execute TypeScript directly and launchd
passes no flags. `package.json` and the CI workflow both say 22.18. The code is right.

## npm scripts

| Script | What it runs |
|---|---|
| `npm run ossq -- <cmd>` | `node --experimental-strip-types src/cli.ts` — the primary entry point |
| `npm run build` | `tsc -p tsconfig.build.json` → `dist/` |
| `npm run prepare` | Runs `build`, so `npm ci` also proves the build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | `vitest run` — 213 tests, ~300 ms, zero network |
| `npm run test:watch` | `vitest` |
| `npm run live-check` | Reads the whole watchlist against live GitHub and reports the budget spend |
| `npm run signal-spread` | Measures signal discrimination across the **whole pool**, not the queue |

`bin` maps `ossq` to `./dist/src/cli.js`, so a global install gets a plain `ossq` command.
The package is `private: true` and has never been published to npm.

## Dependencies

Three, deliberately.

| Package | Why |
|---|---|
| `commander` ^12.1.0 | The only runtime dependency. CLI parsing. |
| `typescript` ^5.7.0 | dev |
| `vitest` ^2.1.0 | dev |
| `@types/node` ^22.10.0 | dev |

## What NOT to run from a documentation session

⚠️ **`ossq scan`** writes `CANDIDATES.md`, appends to `runs/ledger.jsonl`, writes a ~700 KB
run artifact, and makes up to 77 live GitHub requests. The working tree already carries two
uncommitted files produced by exactly this command. Use `ossq queue`, which reads one local
file and touches nothing.

## Related

[[(Note) Command Surface]] · [[(Note) The Weekly Job]] · [[(Note) External Services]] ·
[[(Note) Uncommitted Work]]
