# masterplan.md — oss-contributions
# From an empty folder to a weekly queue that makes 1–2 real contributions a month happen

> **Current sprint: Sprint 2** (move this pointer at every close)
>
> Status: `[ ]` not started · `[~]` in progress · `[x]` done · `[⏭]` deferred (+reason)
>
> File rules: work in order · expand in place, never rewrite · fill **As-shipped delta** +
> **Deferred** each close · greppable TL;DRs · stop and report at every close.

---

## Thesis (for cold-start sessions)

Bruno wants a stronger GitHub presence. The naive build — an agent that mass-produces PRs — is the
exact pattern maintainers spent 2025–26 banning, and would burn his name in the ecosystem he's
trying to join. This builds the version that works: **the agent finds and triages; the human
contributes.**

The 2026 twist the original brief didn't have: **the highest-value contribution is often no longer a
PR.** `inspector` takes issues only and opens its own PRs. `vercel/ai` says a high-quality issue
beats a complete PR and gives the issue author co-authorship on the fix. `fastmcp` says the same and
ignores claiming comments. So the engine routes candidates into **two lanes** — a merged-PR lane
(typescript-sdk, mastra, continue) and an issue/prompt-submission lane (inspector, vercel/ai) —
and prints each repo's actual rules next to each candidate, because violating them is an instant
close.

Two failure modes this plan actively avoids: (1) the scanner quietly becoming a PR bot — prevented
structurally by `src/guard.ts`, not by instructions; (2) the queue producing volume instead of fit —
prevented by a hard cap of 10 and scoring that rewards "Bruno has actually used this tool."

**Owner-gated work is deferred to Sprint 10 by directive.** Sprints 0–9 require nothing from Bruno.

---

## Sprint 0 — Constitution + scaffold
**TL;DR: the two missing house documents, then a typechecking empty CLI.**

- [x] Author `CLAUDE.md` (constitution) and this file — the folder had only `ENGINEERPROMPT.md`
- [x] `git init`; `.gitignore` (node_modules, dist, `.cache/`, `runs/`)
- [x] `package.json`: TS strict, Node ≥ 20, vitest, MIT, `bin` → `ossq`
- [⏭] eslint — deferred: `tsc` strict already carries `noUnusedLocals`/`noUnusedParameters`/
      `noUncheckedIndexedAccess`; three more dev deps buy little on top. Revisit if the codebase grows.
- [x] `tsconfig.json` strict (+ `tsconfig.build.json`); `vitest.config.ts`
- [x] `src/brand.ts` — the single name constant; `cli.ts` routes every user-facing string through it
- [x] `src/cli.ts` skeleton: `scan · queue · rules · doctor`, `--json`, `--no-anim`, `--help`
- [x] `src/report/style.ts` — the inherited design language as code, with the non-TTY rule tested
      (added: it is needed by every later sprint and belongs in the scaffold, not in Sprint 5)
- [x] `aethereum init` — room `oss-contributions` is live (join code `REDACTED`)
- [~] `share_intent` for Sprint 0 — see As-shipped delta
- [x] Deps budget: one runtime dep (`commander`), three dev deps

**Acceptance:** `tsc --noEmit` green · `ossq --help` runs and prints the four commands · vitest runs
(even with one trivial test) · both house documents exist and are consistent with `ENGINEERPROMPT.md`.
**Acceptance result: PASS** — `tsc --noEmit` exit 0 · `ossq --help` lists scan/queue/rules/doctor ·
8 tests green in `test/style.test.ts` · `CLAUDE.md` + `masterplan.md` authored, with the three
research findings that contradict `ENGINEERPROMPT.md` captured as AMENDMENTS rather than edits to it.

**As-shipped delta:**
- The folder had **no `CLAUDE.md` and no `masterplan.md`** — unlike every sibling project. Sprint 0
  therefore *authored* the masterplan rather than expanding one. Everything after this expands in place.
- `src/report/style.ts` pulled forward from Sprint 5 (see above), with 8 tests covering the
  TTY/`NO_COLOR`/`CI` gating and meter width stability.
- `aethereum init` wired the room and installed a statusline, but the Aethereum **MCP tools are not
  present in this session** — `init` wires them for the *next* agent session. So `share_intent` /
  `declare_contract` could not be called. Per CLAUDE.md's stated fallback, the facts are recorded
  here and should be synced on the next session: intent for Sprints 0–1, contract for the
  `ContributionPolicy` schema.
- Node 24.12 is what's installed; `engines` still says ≥20 and nothing used is newer.
- `--experimental-strip-types` runs the CLI from source, so there is no build step in the dev loop.

**Deferred:** eslint (reason above) · `share_intent`/`declare_contract` to next session (MCP tools
not yet loaded) · a `README.md` for the repo itself — held until the Sprint 10 public/private decision.

---

## Sprint 1 — Policy model + PLAYBOOK
**TL;DR: encode every repo's real contribution rules as data; generate the docs from it.**

This is the intellectual core. Getting a repo's policy wrong is what gets a contribution closed on
sight, so the policy is a typed, dated, sourced record — not a paragraph someone remembers.

- [x] `src/policy/schema.ts` (CONTRACT — `declare_contract` owed, MCP tools not loaded):
      `{ repo, lane: "pr"|"issue"|"both", prPolicy: "open"|"issue-first"|"assignment-gated"|"maintainers-only",
        claimComments: "forbidden"|"expected"|"n/a", labelRules[], versionLabels?, disclosure: "none"|"required"|"assisted-by",
        skipIssueFirstWhen?, autoCloseTriggers[], creditsIssueAuthor?, cla?, personalUse, tier, stack[],
        headline, quote?, notes[], sourceUrl, verifiedAt, staleAfterDays }`
- [x] `watchlist.json` — all 12 repos, each read from its live CONTRIBUTING today:
      inspector · typescript-sdk · python-sdk · servers · fastmcp · vercel/ai · mastra · continue ·
      stagehand · pydantic-ai · goose · agents-towards-production
- [x] Encode the exclusions as data too, with reasons (all three, each with a reason long enough that
      the validator accepts it — see the `MIN_EXCLUSION_REASON` note below)
- [x] `src/policy/playbook.ts` — generates `PLAYBOOK.md` from the data; `ossq rules` prints it,
      `ossq rules --repo <r>` prints one, `ossq rules --write` regenerates the file
- [x] `src/policy/load.ts` — runtime load + validate, `prLaneRepos` / `issueLaneRepos` selectors
- [x] `test/policy.test.ts` — 22 tests: committed-data invariants, the lane model, validator
      rejections, staleness, and the generated-file sync check
- [⏭] Staleness via CONTRIBUTING ETag/SHA — deferred to Sprint 2, where the HTTP client with
      conditional-request support actually exists. Date-based staleness (`staleAfterDays`) ships now.

**Acceptance:** every watchlist entry has a `sourceUrl` + `verifiedAt` · `PLAYBOOK.md` regenerates
byte-identically from `watchlist.json` · `ossq rules --repo modelcontextprotocol/inspector` prints
the maintainers-only policy and the prompt-submission instruction.
**Acceptance result: PASS** — 12/12 entries sourced + dated (asserted in tests) · the generated-file
sync test compares `renderPlaybook()` byte-for-byte against the committed `PLAYBOOK.md` · the
inspector view prints `maintainers-only`, the verbatim "send the prompt, not the diff" quote, the
required `v1`/`v2` version labels and the five label rules. `tsc --noEmit` clean, 30 tests green.

**As-shipped delta:**
- **Two design corrections the tests forced, both worth keeping:**
  1. `renderPlaybook()` originally took a `now` and stamped "⚠️ stale" marks into the generated file.
     That makes the output time-dependent, so the drift test would have started failing on a calendar
     boundary rather than on real drift. Staleness moved out of the document and into the runtime
     report (`rules --write` prints which policies are stale). The generator is now a pure function
     of the watchlist.
  2. The exclusion validator accepted a 2-character reason. Added `MIN_EXCLUSION_REASON = 40` — an
     exclusion nobody can justify later just gets re-added by the next person who sees the star count.
- **Node's `--experimental-strip-types` is strip-only**: TypeScript *parameter properties*
  (`constructor(readonly x: T)`) are a syntax error at runtime even though `tsc` accepts them. Fields
  are declared explicitly instead. Worth remembering for every class in later sprints.
- Four policies came back materially stricter than the brief suggested and are now encoded:
  **python-sdk** requires AI disclosure on pain of an **org-wide ban** and explicitly tells
  agents auto-filing PRs to stop · **goose** requires you to write the issue yourself and only
  `Ready`-column issues are implementable · **continue** needs a CLA comment and spells its label
  `good-first-issue` with hyphens, so a query written for `good first issue` silently finds nothing ·
  **pydantic-ai** routes most new capabilities to `pydantic-ai-harness`, not core.
- `servers` turned out to be a better PR target than the brief implied: standard GitHub flow, and
  they explicitly want PRs demonstrating Resources / Prompts / Roots on existing reference servers.

**Deferred:** ETag-based policy drift detection → Sprint 2 · `declare_contract` for the
`ContributionPolicy` schema → next session (Aethereum MCP tools still not loaded).

---

## Sprint 2 — GitHub client + rate-limit governor + THE GUARD
**TL;DR: read-only by construction, and inside the real (not documented) rate limits.**

- [ ] `src/guard.ts`: a single choke point. Any method ≠ `GET` throws `WriteAttemptError`. `gh`
      shells out only via an allowlist (`api` with `-X GET` or no `-X`, `rate_limit`). No token with
      write scope is ever passed anywhere it could be used to write.
- [ ] `test/guard.test.ts`: `POST`/`PATCH`/`PUT`/`DELETE` through the client all throw; a `gh`
      invocation with a non-allowlisted subcommand throws. **This test is the project's spine.**
- [ ] `src/github/client.ts`: core REST (`/repos/{o}/{r}/issues`, `/labels`, `/contents`), conditional
      requests with ETag, disk cache under `.cache/`, and a **governor**: token bucket for core
      (5000/hr) plus a much stricter serialised lane for search with exponential backoff on 403
      secondary limits (verified: trips after ~3 calls at 4s spacing)
- [ ] `src/github/atom.ts`: zero-auth `https://github.com/{o}/{r}/issues.atom` fallback, filtered
      client-side — the path that works with no token at all
- [ ] `src/github/search.ts`: narrow supplement only; every call goes through the governor
- [ ] Auth: read the existing `gh` keyring token via `gh auth token`; never store it on disk

**Acceptance:** guard test green · a scan of the full watchlist completes with **zero 403s** ·
governor accounting matches `gh api rate_limit` before/after within 2 requests · atom path returns
issues with the token removed from the environment.
**As-shipped delta:** · **Deferred:**

---

## Sprint 3 — Fetch + normalize candidates
**TL;DR: one `Candidate` shape, deduped and cached, for the whole watchlist.**

- [ ] `src/candidate.ts` (CONTRACT): `{ repo, number, title, url, createdAt, updatedAt, comments,
      reactions, labels[], assignee, lane, hasLinkedPR, bodyExcerpt, reproPresent, firstSeenAt }`
- [ ] Filter at fetch: open · unassigned · not a PR · not `waiting on submitter`/`waiting on spec`/
      `duplicate`/`question` · exclude anything with a linked open PR (contested)
- [ ] `hasLinkedPR` via the timeline endpoint (`cross-referenced` events) — core REST, not search
- [ ] Dedupe against previous runs; `firstSeenAt` persists so "fresh" means fresh to the queue
- [ ] `runs/<iso-date>.json` raw artifact per scan — auditable, never overwritten

**Acceptance:** full watchlist scan produces a deduped candidate set · re-running within the cache
window makes zero network calls · a candidate with an open linked PR is excluded and the exclusion
is logged with its reason.
**As-shipped delta:** · **Deferred:**

---

## Sprint 4 — Scoring
**TL;DR: rank by fit, not by ease. One scorer per signal, each independently testable.**

- [ ] `src/score/` — one module per signal, each returning `{ points, why }` so the queue can
      explain itself:
      - **stack match** — TS/React/MCP > Python > other; MCP-protocol issues score highest
      - **lane fit** — a `pr`-lane issue Bruno can actually merge outranks an `issue`-lane one,
        *unless* the issue-lane repo credits co-authorship (vercel/ai) — then they're level
      - **freshness** — recent = less likely contested; decays over ~30 days
      - **contest signal** — `comments:<3`, low reactions, no linked PR, no claiming comments
      - **maintainer responsiveness** — median time-to-first-maintainer-response on that repo's
        recent issues; a repo that never replies scores its candidates down
      - **reproduction present** — an issue with steps is one that can be verified (the curl rule)
      - **personal use** — a flag in `watchlist.json` for tools Bruno actually runs; this is his
        highest-quality bug-discovery surface and scores accordingly
- [ ] `src/score/index.ts` composes them; weights in one exported constant, tuned in Sprint 8
- [ ] Hard cap: 10 candidates. If more qualify, show fewer, better.

**Acceptance:** each scorer unit-tested against fixtures · scores are explainable — every candidate
carries the `why` list that produced its number · cap enforced.
**As-shipped delta:** · **Deferred:**

---

## Sprint 5 — Queue output
**TL;DR: `CANDIDATES.md` is the deliverable; the terminal render is how it's read.**

- [ ] `src/queue/write.ts` → `CANDIDATES.md`: per candidate — link, repo, lane, score + why,
      **that repo's rules verbatim from the policy data** (issue-first? assignment-gated? claiming
      comments forbidden? disclosure required? version label?), and the next physical action
- [ ] Two sections, never merged: **PR lane** and **Issue / prompt-submission lane**
- [ ] A standing header: the agent found these; Bruno picks; the agent does not comment or open PRs
- [ ] `src/report/terminal.ts` — inherited language: monochrome + green for live values, `>` machine
      speech, box-drawing, meters. Staging off for non-TTY / `NO_COLOR` / `CI`.
- [ ] `ossq queue` renders the current `CANDIDATES.md`; `--json` for machine use
- [ ] Run history: `runs/` retained, plus a one-line-per-run ledger

**Acceptance:** `CANDIDATES.md` written with both lanes populated from a real scan · `ossq queue |
cat` and `NO_COLOR=1 ossq queue` emit zero ANSI and zero staging · every candidate shows its repo's
rules · `--json` validates against the candidate schema.
**As-shipped delta:** · **Deferred:**

---

## Sprint 6 — ccline segment
**TL;DR: the queue becomes ambient instead of a file you forget to open.**

- [ ] `segment/oss.ts` using `createRegistry()` from `ccline-cli/segments` — `{ name, summary, render }`
- [ ] Renders `oss 3 new` (green only when the count is live and non-zero); silent when the queue is
      empty — a segment with nothing to say says nothing
- [ ] Reads the queue from disk only. No network in the render path, ever. Budget: well under
      ccline's 300ms whole-line budget.
- [ ] Fail-soft per ccline's invariants: throws → drops itself, never the line; never non-zero exit;
      never writes stderr
- [ ] `test/segment.test.ts`: garbage stdin, missing queue file, corrupt JSON — all render nothing
      and exit 0

**Acceptance:** `ccline preview` shows the segment with a populated queue and omits it when empty ·
garbage on stdin → `$?` is 0 checked without a pipe in front of it · render path makes zero network
calls (asserted by the guard's call counter).
**As-shipped delta:** · **Deferred:**

---

## Sprint 7 — Weekly schedule + doctor
**TL;DR: authored and tested, installed by Bruno in Sprint 10.**

- [ ] `scripts/launchd/dev.jaamaa.ossq.plist` — Monday 09:00 Australia/Melbourne, `StartCalendarInterval`,
      logs to `runs/launchd.log`, runs `ossq scan --quiet`
- [ ] `scripts/launchd/install.sh` — idempotent load/unload; **not run by the agent** (Sprint 10)
- [ ] Missed-run behaviour: laptop asleep Monday → runs at next wake; the queue header states the
      scan's actual timestamp so a stale queue is never mistaken for a fresh one
- [ ] `ossq doctor`: gh token present + scopes · rate-limit headroom · cache state · queue age ·
      ccline segment wired · launchd job loaded — each with a `>` line and a pass/fail
- [ ] Notification on completion (macOS `osascript`), suppressed when the queue is empty

**Acceptance:** `plutil -lint` passes on the plist · `install.sh` is idempotent in a dry-run ·
`ossq doctor` reports every surface, correctly showing the launchd job as *not installed*.
**As-shipped delta:** · **Deferred:**

---

## Sprint 8 — Live dry-run + tuning
**TL;DR: run it for real, then fix what the real output reveals.**

- [ ] Full live scan against the whole watchlist; capture the raw run artifact
- [ ] Re-verify every policy in `watchlist.json` against the live CONTRIBUTING files; correct drift
      and `record_decision` (the lane model is dated Aug 2026 and these files move)
- [ ] Tune scoring weights against the actual output — the test is "would Bruno pick this up?", not
      a metric
- [ ] Confirm zero 403s across a full run; measure wall-clock and request count
- [ ] `record_verification` with the run artifact as evidence

**Acceptance:** a real `CANDIDATES.md` with ≥5 candidates Bruno would plausibly act on, both lanes
represented · zero 403s · policies re-verified with fresh `verifiedAt` dates.
**As-shipped delta:** · **Deferred:**

---

## Sprint 9 — Contribution assets
**TL;DR: the templates that make the human half fast and in his own voice.**

- [ ] `templates/issue-bug.md` — repro-first, in Bruno's voice, mapped to inspector's required
      fields (client: Web/TUI/CLI, version line, transport) and to the version-label rule
- [ ] `templates/issue-prompt-submission.md` — inspector's "I fixed it locally" path: the exact
      prompt text, before/after behaviour, how it was verified
- [ ] `templates/pr-description.md` — what was broken, how it was reproduced, what changed, how it
      was verified, `Fixes #N`; disclosure trailer where the project requires it
- [ ] `CHECKLIST.md` — the per-contribution workflow from `ENGINEERPROMPT.md` Part 4, with the
      non-negotiables: read CONTRIBUTING in full · never submit an unreproduced fix · failing test
      first · full suite + linter · never post a claiming comment
- [ ] Voice rules, written down: no LLM tells, no "I hope this helps", no restating the issue back
      at the maintainer, no hedging. Short, specific, verifiable.

**Acceptance:** templates exist for both lanes and match each target repo's required fields ·
`CHECKLIST.md` is a page Bruno can follow without re-reading the brief.
**As-shipped delta:** · **Deferred:**

---

## Sprint 10 — OWNER-GATED (deferred to the very end, by directive)
**TL;DR: everything that needs Bruno personally. The agent prepares; it does not act.**

Nothing here is done by the agent. Each item is staged so Bruno's step is one action.

- [ ] Install the launchd job (`scripts/launchd/install.sh`) — first weekly run
- [ ] Decide: does this repo ever go public? (framing risk during the backlash — see CLAUDE.md)
- [ ] Join the MCP Contributor Discord, say hello in `#inspector-dev` — the actual door into the
      inspector lane, and the path toward maintainership
- [ ] Attend a community call (meet.modelcontextprotocol.io)
- [ ] Pick the first candidate from the queue; comment / request assignment per that repo's rules
- [ ] Reproduce → failing test → fix → full suite → PR in his voice (agent pairs, human submits)
- [ ] Aethereum `ask_human` gates: any spend, any publish, any public naming
- [ ] Adjacent, from the brief: the Aethereum MCP contract-negotiation architecture writeup; an
      **Engineering** section in the Sentinel / Poke AI / Aethereum READMEs covering the AI
      architecture rather than the product pitch

**Acceptance:** owner-gated — closes when Bruno says it closes.
**As-shipped delta:** · **Deferred:**

---

## Backlog (post-v1)
- Track outcomes: did a queued candidate become a merged PR / a shipped maintainer fix? Feed that
  back into scoring — the only real signal of whether the heuristic works.
- A `contributed.md` ledger: every contribution, its lane, its outcome. This is the CV artifact.
- Watch `br9704`'s own repos for inbound issues (the other side of the same loop).
- Detect new `prs welcome` / `help wanted` labels appearing on old issues (a repo opening a door).
- GraphQL batching if the watchlist outgrows the core rate limit.

---

## Cross-cutting definition of done
- The guard test is green. If it ever fails, nothing else matters.
- `tsc --noEmit` + vitest green at every sprint close.
- `PLAYBOOK.md` regenerates from `watchlist.json`; no hand-edited policy prose anywhere.
- No ANSI, no staging, no spinner when piped / `NO_COLOR` / `CI`.
- Every public-facing claim about a repo's rules carries a `sourceUrl` and a `verifiedAt`.
- Aethereum room current: intents per sprint, contracts declared, decisions + verifications recorded.

---

## AMENDMENTS (Aug 2026 — research findings that changed the brief)

**A1 · The entry repo cannot merge Bruno's PRs.** `ENGINEERPROMPT.md`'s locked decision ("Entry
repo: `modelcontextprotocol/inspector` first") was made without its CONTRIBUTING, which reads:
*"We accept issues, not pull requests… Pull requests against this repository are opened by the repo
maintainers only"* — including org members with write access. Resolution (owner-approved):
**dual-lane.** Inspector stays the entry for issues + prompt submissions and the
Discord→maintainership path; `modelcontextprotocol/typescript-sdk` becomes the merged-PR lane. Live
at time of writing: ts-sdk had 7 unassigned `help wanted` + 8 `good first issue`; inspector had 54
open unassigned issues and **0** `good first issue`.

**A2 · The tier moved to issues-first generally.** `vercel/ai` prefers a high-quality issue to a PR
and credits the issue author with co-authorship on the fix. `fastmcp` says a great issue is the best
contribution and ignores claiming comments. This is why scoring treats a credited issue-lane
candidate as equal to a PR-lane one, and why the success metric below changed.

**A3 · Success metric revised.** The brief's "1–2 merged PRs/month" is unreachable in two of the
five Tier-1 repos by policy. The metric is now **1–2 landed contributions/month**, where "landed"
means: a merged PR, *or* an issue a maintainer shipped a fix for (with co-authorship where the
project gives it), *or* a prompt submission the maintainers reproduced. All three are permanent,
linkable CV lines. Star-farming patterns remain banned outright.

**A4 · The search API cannot carry the scan.** Verified: secondary rate limit at ~3 `search/issues`
calls even with 4s spacing, while core REST sat at 4997/5000. Architecture changed to core REST +
`.atom` first, search as a throttled supplement. This is why Sprint 2 has a governor rather than a
`sleep`.

**A5 · "use ccline" (owner directive).** The queue surfaces as a ccline statusline segment —
`ccline` exposes `createRegistry()` from `ccline-cli/segments` taking `{ name, summary, render }` —
and this project inherits ccline's engineering invariants (render path never exits non-zero, every
segment independently fail-soft, name through one constant). Sprint 6.

**A6 · Owner-gated work is deferred to the very end (owner directive).** All of it collected in
Sprint 10. Sprints 0–9 require nothing from Bruno.
