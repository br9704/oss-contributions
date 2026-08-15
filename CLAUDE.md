# CLAUDE.md — oss-contributions
# An agent that finds and triages OSS contribution candidates. A human who contributes.

Read this file at the start of every session. `masterplan.md` is the single source of truth for sequencing.

---

## What this is

`ossq` — a local CLI + weekly launchd job that scans a fixed watchlist of repos, scores open issues
against Bruno's actual skills, and writes a review queue to `CANDIDATES.md`. **Its output is a
file.** It never opens a PR, never comments, never claims work. That is enforced in `src/guard.ts`,
not in a prompt.

The thing being built is reputation, not software. The software exists because the alternative —
scanning GitHub by hand every week, or worse, letting an agent mass-produce PRs — either doesn't
happen or actively destroys the reputation it was meant to build.

### Why the guard is the product

Maintainers spent 2025–26 being buried in AI-generated contributions and responded with hard policy:
curl killed its bug bounty (Jan 2026) after AI-fabricated reports pushed valid submissions below
~5%; Ghostty runs a vouch system; tldraw auto-closes external PRs by default; QEMU, NetBSD, Gentoo
and Zig ban AI contributions outright; Linux/LLVM/Fedora allow them with mandatory `Assisted-by:`
disclosure. LangChain's framing: *"Mass automated contributions represent a denial-of-service attack
on our human effort."*

An agent that opens PRs is the exact pattern being banned. An agent that produces a **shortlist for
a human** is the one that works. The guard makes the difference structural rather than aspirational.

---

## Owner

| | |
|---|---|
| Name | Bruno Jaamaa · jaamaabruno@gmail.com · GitHub `br9704` |
| Identity goal | "MCP-ecosystem person" — has shipped production MCP infra (Aethereum, ~2k npm installs) |
| Timezone | Australia/Melbourne (the weekly job fires Monday 09:00 local) |
| Existing OSS | `ccline` (github.com/br9704/ccline, npm `ccline`), `aethereum`, `gitpulse` |

---

## Source of truth — read this first

1. **`masterplan.md`** — sequencing, sprints, acceptance criteria. Work only the active sprint.
2. **`ENGINEERPROMPT.md`** — the brief: target list, the 2025–26 backlash research, workflow rules.
3. This file — rules, architecture index, verified facts.

Precedence when they disagree: masterplan (sequencing) > this file (rules) > engineerprompt (brief).

### Masterplan discipline (the contract)
- At session start: open `masterplan.md`, find the **Current sprint** pointer at the top, work only
  that sprint.
- Mark every task as you go: `[ ]` not started · `[~]` in progress · `[x]` complete · `[⏭]` deferred
  (with a one-line reason).
- **Never delete or rewrite masterplan content.** Expand in place: add sub-tasks, file paths, edge
  cases, findings. Deepen, don't replace.
- At sprint end: fill that sprint's **As-shipped delta** and **Deferred** blocks, move the
  Current-sprint pointer, update the "Current state" line at the bottom of this file.
- A sprint is not done until its **Acceptance** block passes. Never skip, never partially complete
  and move on. **Stop and report at every sprint close.**

---

## Aethereum sync — required workflow

The CLI is installed globally but **not on `PATH`** — invoke it as `~/.npm-global/bin/hive`
(package `aethereum@0.9.9`, linked from `~/Desktop/REDACTED-PRIVATE/packages/cli`). This project is not yet
wired to a room; Sprint 0 runs `aethereum init`.

> The room join code and the MCP bearer token are **credentials**. They are not recorded in this
> file, and they must not be committed — see the Sprint D note in "Current state".

- First session: `aethereum init` in the repo root, join/create the project room.
- `share_intent` at every sprint start — one line, what you're about to do.
- `declare_contract` for every interface other code consumes: the `ContributionPolicy` schema, the
  `Candidate` schema, the `CANDIDATES.md` format, the ccline segment contract.
- `record_decision` for every architectural fork, with a `why`.
- `ask_human` for owner-gates — **all of which live in Sprint 10 by directive.** Do not block on
  them; keep working.
- `record_verification` at each sprint gate with pass/fail + evidence.
- Marking a masterplan task `[x]` without having shared intent for that sprint is a workflow
  violation.

Note: the Aethereum MCP tools (`share_intent`, `declare_contract`, …) land in the agent session
after `init` wires them; in a session where they are absent, record the same facts in the sprint's
**As-shipped delta** and sync on the next session rather than skipping them.

---

## Locked decisions (do not relitigate)

- **The agent never writes to GitHub.** No PRs, no issues, no comments, no reactions, no
  assignment requests. `src/guard.ts` rejects any HTTP method that is not `GET` and allowlists the
  read-only `gh` subcommands. A test proves it. This is not configurable.
- **Dual-lane, not one funnel.** Some repos take PRs; some take only issues. The scanner routes
  every candidate to a lane and shows that repo's rules beside it. See "The lane model" below.
- **Policy is data, not prose.** `PLAYBOOK.md` is *generated* from `watchlist.json` so the
  documentation cannot drift from the scanner's behaviour (the `RULES.md` pattern from `mcpaudit`).
- **Core REST + `.atom` first, `search/issues` last.** Verified Aug 2026: the search API's secondary
  rate limit trips after ~3 calls even at 4s spacing, while core sat at 4997/5000. Search is a
  narrow supplement behind the governor, never the primary path.
- **Low volume is the point.** 1–2 genuinely-reviewed contributions per month. Volume is the spam
  signal. The queue caps at 10 candidates; if scoring surfaces more, it shows fewer, better.
- **Private repo.** Publish decision deferred to Sprint 10 — an "OSS contribution finder" published
  during this backlash needs its framing thought through, not shipped by default.
- TypeScript strict, Node ≥ 20, vitest, minimal justified deps. `tsc --noEmit` + tests green before
  any sprint closes.
- Design is **inherited, never designed here** — see "Design language" below.

## The lane model (verified Aug 2026 — re-verify at Sprint 8)

| Lane | Means | Repos |
|---|---|---|
| `pr` | A PR from an outsider can merge | typescript-sdk, mastra, continue, pydantic-ai (docs), fastmcp (`prs welcome` only) |
| `issue` | The contribution *is* the issue; PRs are unwelcome or maintainer-only | inspector, vercel/ai (preferred), fastmcp (default) |
| `both` | Either, depending on the issue's labels | servers, python-sdk |

Verified policy quotes that drive this:
- **`modelcontextprotocol/inspector`** — *"We accept issues, not pull requests. Design and
  implementation are done by the maintainers. If you've already built a fix or feature locally,
  share the prompt you used to produce it — not the source code."* It applies to everyone outside
  the maintainer team, *"including organization members who happen to have write access."*
  (Re-verified verbatim against the live CONTRIBUTING on 2026-08-15. The earlier paraphrase here —
  "Pull requests against this repository are opened by the repo maintainers only" — is **not** in
  their document; do not quote it.) If you fixed it locally they want **the prompt you used**, not the
  diff. Every issue must carry a version label (`v1` or `v2`; target v2 when in doubt). The door in
  is `#inspector-dev` on the MCP Contributor Discord → scoped supervised work → maintainership.
- **`vercel/ai`** — *"the most helpful contribution is often a high-quality issue rather than a
  complete pull request"*; issue authors get **co-authorship credit** on the resulting fix PR. PRs
  still welcome for docs, examples, failing tests, provider implementations.
- **`jlowin/fastmcp`** — *"the best contribution is a great issue."* Never post claiming comments
  ("can I work on this?") — they are ignored and are the most common noise. `prs welcome` skips the
  assignment gate; everything else is assignment-gated, and the issue's author has first claim.
- **`modelcontextprotocol/typescript-sdk`** — the real merged-PR lane. Straightforward bug fixes
  with tests skip issue-first. `help wanted` means *"maintainers probably won't get to this"*;
  `ready for work` is reserved for maintainers — never target it.
- **`mastra-ai/mastra`** — PRs must link an issue (`Fixes #123`); a PR against an issue still
  labelled `status: needs triage` / `status: needs approval` is auto-closed.

## Design language (inherited from `gitpulse/MOTION.md` — do not redesign)

Monochrome, with green reserved for positive/live values only · `>` prefix for machine speech ·
box-drawing structure · `[████████░░░] 72%` meters · counters, not vibes. **All staging, spinners
and colour off** when `!process.stdout.isTTY`, `NO_COLOR`, or `CI`. Errors print instantly, never
animated — speed is the apology.

## Engineering invariants (inherited from `ccline`)

1. The **statusline segment never exits non-zero and never writes to stderr.** A broken segment must
   not touch a Claude Code session. Verify with garbage on stdin, checking `$?` *without a pipe in
   front of it*.
2. **Every segment is independently fail-soft** — one that throws drops itself, never the line.
3. Route the user-facing name through **one constant** (`src/brand.ts`) so a rename is one line.

---

## Architecture index

```
oss-contributions/
├── masterplan.md · CLAUDE.md · ENGINEERPROMPT.md
├── PLAYBOOK.md          # per-repo contribution rules — GENERATED from watchlist.json
├── CANDIDATES.md        # the review queue — GENERATED, the only output that matters
├── watchlist.json       # repos × lane × policy × verifiedAt
├── src/
│   ├── brand.ts         # THE name constant
│   ├── guard.ts         # GET-only invariant — the spine
│   ├── cli.ts           # commander: scan · queue · rules · doctor
│   ├── github/          # client.ts (core REST + governor + cache) · atom.ts · search.ts
│   ├── policy/          # ContributionPolicy schema + PLAYBOOK generator (CONTRACT)
│   ├── score/           # the ranking heuristic, one scorer per signal
│   ├── queue/           # CANDIDATES.md writer + run history
│   └── report/          # terminal render (inherited language)
├── segment/             # ccline segment: `oss 3 new`
├── scripts/launchd/     # weekly plist + install script (installed by Bruno, Sprint 10)
└── test/
```

## Current state

> Update at every sprint close.

**Current state:** **Sprints 0–9 complete; Sprint D (documentation) complete.** The engine is built,
tested and running: `ossq scan | queue | rules | doctor`, a scored dual-lane queue in
`CANDIDATES.md`, a ccline statusline segment, a weekly launchd job (authored, lints clean, **not
installed**), and the contribution assets (`CHECKLIST.md`, `templates/`). 213 tests green,
`tsc --noEmit` clean, zero 403s across full live scans.

Sprint D added `README.md` (public-facing, every number linked to a committed receipt),
`PROJECT.json` (the machine-readable card the portfolio consumes), `docs/evidence/` (scan summary,
exclusion histogram, signal spread, ledger, live-check and test output) and `docs/media/demo.svg`.
**Nothing may be pushed public until the Aethereum bearer token committed in `.mcp.json`,
`opencode.json`, `.cursor/mcp.json` and `.vscode/mcp.json` is purged from git history and rotated** —
it entered at the first commit, so it is in every one of them. That purge is Bruno's to run.

**Only Sprint 10 remains, and every item in it is Bruno's** — installing the launchd job, the
public/private decision, joining `#inspector-dev`, picking the first candidate, and the adjacent
writing. The agent does not do any of it.

**Aethereum sync is paid off** (Sprint D — the MCP tools loaded for the first time). Four contracts
declared with behavioural conformance specs — `ContributionPolicy (watchlist.json)`, `Candidate`,
`CANDIDATES.md format`, `ccline segment: oss` — plus seven decisions with their reasons and ten
sprint-gate verifications. `runs/ledger.jsonl` is now genuinely committed; the rest of `runs/` is
regenerable and stays local.

Carry forward: Node's `--experimental-strip-types` rejects TypeScript parameter properties · a
generated document must be a pure function of its input · **read the rate budget from
`x-ratelimit-*` response headers, not the lagging `/rate_limit` endpoint** · `gh api <path> -f k=v`
is a POST · the REST issues endpoint is PR-dominated, so paginate toward non-PR issues · repo-level
signals tie, so the queue needs a diversity cap · freshness measures from `createdAt` · the
statusline and launchd job need Node ≥ 22.18, above the `engines` floor of 20 · launchd gives a
minimal PATH · **`issues.atom` returns 406 — GitHub retired the issues feed, so a token is required**
· measure signal discrimination on the pool, never on the queue.
