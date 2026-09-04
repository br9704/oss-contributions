---
id: 4a2bb334-fe4e-4e6c-b110-8885f67e6d87
title: "Locked Decisions"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/CLAUDE.md"
---

# Locked Decisions

**Do not relitigate these.** Sourced from the repo's `CLAUDE.md` "Locked decisions" block
and `PROJECT.json`'s `built.decisions` array, cross-checked against the code.

## The seven

**1. The agent never writes to GitHub.** No PRs, no issues, no comments, no reactions, no
assignment requests. `src/guard.ts` rejects any method that is not GET or HEAD and
allowlists read-only `gh` subcommands. 23 tests prove it. *Not configurable.*
→ [[(Note) The Guard]]

**2. Dual-lane, not one funnel.** Some repos take PRs; some take only issues. Every
candidate is routed to a lane and shown that repo's rules beside it. A single funnel would
have aimed every candidate at a door that is closed. → [[(Note) What ossq Is]]

**3. Policy is data, not prose.** `PLAYBOOK.md` is generated from `watchlist.json` so the
documentation cannot drift from the scanner's behaviour. The pattern is inherited from
`mcpaudit`'s `RULES.md`. → [[(Note) Data Models]]

**4. Core REST plus conditional requests first, `search/issues` last.** Measured, not
assumed: search tripped a secondary rate limit after ~3 calls at 4 s spacing while core sat
at 4997/5000. Search returns `degraded: true` rather than throwing, so it can never take
down a scan. → [[(Note) System Architecture]]

**5. Low volume is the point.** 1–2 genuinely reviewed contributions per month. Volume is
the spam signal. The queue caps at 10; if scoring surfaces more, it shows fewer, better.
→ [[(Note) The Scoring Model]]

**6. An unknown linked-PR status stays unknown.** Guessing "no PR references this" would
promote a contested issue to the top of the queue, which is the worst failure this tool has.
Only a confirmed open PR causes a drop.

**7. Design is inherited, never designed here.** Monochrome, green reserved for
positive/live values only, `>` prefix for machine speech, box-drawing structure, counters
not vibes. Inherited from `gitpulse/MOTION.md`. Engineering invariants inherited from
`ccline`: a statusline segment never exits non-zero and never writes to stderr; every
segment is independently fail-soft; the user-facing name routes through one constant
(`src/brand.ts`).

## Two decisions that changed

**"Private repo. Publish decision deferred to Sprint 10."** ⚠️ **Superseded.** The repo's
`CLAUDE.md` still carries this line, but the repo is now **public** at
`github.com/br9704/oss-contributions`, the CI badge points at the public Actions page, and
`PROJECT.json` reads `"status": "published"`. The code and the remote are right; that line
of `CLAUDE.md` is stale. Logged in [[(Report) Gaps & Questions]].

**"Node ≥ 20."** ⚠️ **Superseded.** The real floor is **22.18**, set in `package.json`
`engines` and in CI, because the segment and the launchd job execute TypeScript directly and
launchd passes no flags.

## The decision the research broke

The brief's first locked decision was wrong, and reading the CONTRIBUTING files is what
found it. `modelcontextprotocol/inspector` was named as the entry repo and merged pull
requests as the goal. Inspector does not accept pull requests from anyone outside the
maintainer team, including org members with write access. Two more of the five target repos
preferred issues to patches.

So the success metric changed from **"1–2 merged PRs a month"** to **"1–2 landed
contributions"**, where a merged PR, a maintainer-shipped fix on an issue you filed, and a
reproduced prompt submission all count. The dual-lane model exists because of that reading.

Four other policies came back materially stricter than the brief assumed, including one that
spells its label `good-first-issue` with hyphens, so a query written for `good first issue`
silently finds nothing.

## Carry-forward facts the repo insists on

- Node's `--experimental-strip-types` rejects TypeScript parameter properties.
- A generated document must be a **pure function** of its input.
- Read the rate budget from `x-ratelimit-*` response headers, not `/rate_limit`.
- `gh api <path> -f k=v` is a **POST**.
- The REST issues endpoint is PR-dominated, so paginate toward non-PR issues.
- Repo-level signals tie, so the queue needs a diversity cap.
- Freshness measures from `createdAt`.
- launchd gives a minimal PATH.
- `issues.atom` returns 406, so a token is required.
- Measure signal discrimination on the **pool**, never on the queue.

## Related

[[(Note) The Guard]] · [[(Note) The Scoring Model]] · [[(Note) Git History]] ·
[[adr-writer]] · [[(Report) Gaps & Questions]]
