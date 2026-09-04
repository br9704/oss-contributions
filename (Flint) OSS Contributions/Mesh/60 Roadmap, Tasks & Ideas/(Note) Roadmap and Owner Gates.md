---
id: bd22aecb-b36f-4006-ac43-022d16991865
title: "Roadmap and Owner Gates"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/masterplan.md"
---

# Roadmap and Owner Gates

**Every remaining item belongs to a person, not to the tool.** Sprints 0 through 9 and
Sprint D are closed. `masterplan.md` has no unchecked agent tasks left. What is open is
Sprint 10, and Sprint 10 was owner-gated by directive from the start (amendment A6:
*"Sprints 0–9 require nothing from Bruno"*).

## Sprint 10 — the owner gates

| Item | State | Note |
|---|---|---|
| Install the launchd job | ✅ **done** | `dev.jaamaa.ossq` is installed and firing. The masterplan still marks it `[⏭] blocked by the Claude Code permission classifier` — that is stale; the plist is at `~/Library/LaunchAgents/` and `launchctl list` reports last exit **0**. |
| Decide whether the repo goes public | ✅ **done** | It is public. `PROJECT.json` reads `"status": "published"` and the case study is live. The masterplan and `CLAUDE.md` both still say "deferred" and "private repo" — stale. |
| Wire the statusline into Claude Code settings | ⚠️ **open, and correctly so** | A real conflict only Bruno can resolve. His user settings run `@cometix/ccline`; this repo's `.claude/settings.json` runs the **Aethereum** statusline installed in Sprint 0. Wiring the `oss` segment means replacing one of two statuslines he actively chose. |
| Join the MCP Contributor Discord, post in `#inspector-dev` | ⚠️ **open** | Message drafted at `drafts/inspector-dev-intro.md`, gitignored. Posting it is a human's, and cannot be otherwise: an agent introducing itself as a person in a maintainer community would cost exactly the relationship this is meant to start. |
| Attend a community call | ⚠️ **open** | meet.modelcontextprotocol.io. Advice recorded: turn up, listen, put the recurring slot in the calendar rather than deciding weekly. |
| Pick the first candidate | ✅ **done** | `modelcontextprotocol/typescript-sdk#2619`. Unassigned, zero comments, reproduction described, in the one Tier-1 repo with a real merged-PR lane, and it qualifies for their "straightforward bug fix with tests" exemption from issue-first. **No comment was required and none was posted.** |
| Submit the PR | ⚠️ **open — the engineering half is done** | `drafts/mcp-sdk-2619/fix.patch`, 6 files, +225. Reproduced from source, **9** tests written failing first then passing, `packages/client` **794 passing up from 785**, no regressions, `tsc --noEmit` clean, lint clean. The 3 build-dependent failing test files were verified to fail identically on a clean checkout, so they are environmental. **`src/guard.ts` makes this tool incapable of submitting it.** |
| Rotate the Aethereum bearer token | ⚠️ **open** | Purged from git history; treat it as burned. → [[(Note) External Services]] |
| Re-read `python-sdk`'s CONTRIBUTING | ⚠️ **open** | The drift detector fired on 2026-08-15 by comparing the file's SHA between runs. Its stored `verifiedAt` is now older than the document. |

## The post-v1 backlog

From `masterplan.md`, in the order it lists them:

1. **Track outcomes.** Did a queued candidate become a merged PR or a shipped maintainer
   fix? Feed that back into scoring. This is *"the only real signal of whether the heuristic
   works"*, and it is the answer to the project's single biggest weakness.
2. **A `contributed.md` ledger.** Every contribution, its lane, its outcome. Explicitly
   described as *"the CV artifact"*.
3. **Watch `br9704`'s own repos for inbound issues** — the other side of the same loop.
4. **Detect new `prs welcome` / `help wanted` labels appearing on old issues** — a repo
   opening a door.
5. **GraphQL batching** if the watchlist outgrows the core rate limit.

## Designed but not built

Nothing in the masterplan is designed and unbuilt except the backlog above. The two
capabilities that were designed and then *deliberately downgraded* are worth naming:

- **Maintainer responsiveness** was designed as median time-to-first-maintainer-response and
  shipped as a comment-fraction proxy, because the real thing costs hundreds of requests per
  repo per week for a tiebreaker.
- **The zero-auth atom fallback** was designed as a universal no-token path and is dead:
  `issues.atom` returns HTTP 406.

Both are in [[(Note) Honest State]].

## ⚠️ A referenced file that does not exist

`masterplan.md` says four times that **`HANDOFF.md` holds the staged version** of every
Sprint 10 item — commands, links, and the first candidate with its reasoning. `HANDOFF.md`
is **not on disk and was never tracked in git**. Anyone following the masterplan to execute
Sprint 10 will look for it and not find it. Logged in [[(Report) Gaps & Questions]].

## Related

[[(Note) Honest State]] · [[(Note) Locked Decisions]] · [[(Report) Gaps & Questions]] ·
[[(Note) The Watchlist]]
