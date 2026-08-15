# masterplan.md — oss-contributions
# From an empty folder to a weekly queue that makes 1–2 real contributions a month happen

> **Current sprint: Sprint 10 — OWNER-GATED. Sprints 0–9 are complete.** (move this pointer at every close)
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
- [x] `share_intent` for Sprint 0 — deferred at the time (MCP tools not loaded), **paid in Sprint D**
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

- [x] `src/guard.ts`: a single choke point. Any method ≠ `GET`/`HEAD` throws `WriteAttemptError`;
      non-GitHub hosts and non-https are refused too. `gh` shells out only via an allowlist
      (`api`, `auth token|status`). Plus a `networkCalls` counter so a test can assert a code path
      touched the network zero times.
- [x] `test/guard.test.ts` — 23 tests. **This test is the project's spine.**
- [x] `src/github/governor.ts`: two lanes, one serialised chain. Core spaced 120ms, search 10s,
      exponential backoff honouring `retry-after`, a core reserve that refuses to spend the last
      100 requests, and `detectThrottle` that distinguishes a real secondary limit from a 403 that
      is actually a permissions failure (retrying that forever would be a bug).
- [x] `src/github/cache.ts`: ETag + body on disk under `.cache/`; a corrupt entry is a miss, never
      an error — the cache must not be able to break a scan.
- [x] `src/github/client.ts`: governed, cached, conditional GETs; `parseNextLink` for real
      `rel="next"` pagination with a cap that reports `truncated` instead of silently truncating.
- [x] `src/github/atom.ts`: zero-auth `issues.atom` fallback; drops the PRs the feed mixes in,
      decodes entities, returns `[]` for junk rather than throwing.
- [x] `src/github/search.ts`: narrow supplement; returns `degraded: true` instead of throwing, so a
      throttled supplement can never take down a scan.
- [x] Auth: `gh auth token` through the guard's allowlist; never written to disk by us.
- [x] `scripts/live-check.ts` + `npm run live-check` — the live acceptance harness.

**Acceptance:** guard test green · a scan of the full watchlist completes with **zero 403s** ·
governor accounting matches `gh api rate_limit` before/after within 2 requests · atom path returns
issues with the token removed from the environment.
**Acceptance result: PASS, with one criterion corrected** — see the delta. 78 tests green,
`tsc --noEmit` clean. Full 12-repo live scan, twice: **zero 403s, zero backoffs, zero failures.**
Cold run 12 requests / 13 budget / 14.3s. Warm run 12 requests, **11 of them 304 Not Modified**,
costing **3** budget units / 12.6s.

**As-shipped delta:**
- **The `/rate_limit` endpoint is not a usable measuring instrument, and the acceptance criterion
  that depended on it was wrong.** It reported `remaining: 4810 / used: 190` and did not move across
  a dozen real requests, while the `x-ratelimit-*` headers on those same responses decremented
  correctly (4891 → 4890). It is a lagging view. Budget is now measured only from response headers,
  which is what `Governor.observe()` already consumed — the design was right, the *test* was
  measuring with the wrong tool. Criterion restated: *governor request count is accounted for by the
  header-derived budget delta, within 2.*
- **The check caught a real bug in itself first**: both `rate_limit` calls hit the same URL, so the
  second returned a **304 replay of the first response** — measuring the budget against a cached copy
  of itself. Fixed with an explicit `noCache` on measurement reads. Worth remembering: conditional
  caching quietly breaks any endpoint whose whole value is that it changes.
- **Conditional requests make the weekly re-scan nearly free** — 11 of 12 responses came back 304 at
  a cost of 3 budget units against 13 cold. This is a stronger position than the plan assumed and
  takes rate limits off the table as a design constraint for Sprint 3.
- **`gh api` has a genuine footgun the guard now blocks**: `gh api <path> -f k=v` is a **POST**,
  because field flags imply a request body. A command that reads like a search is a write. Field
  flags are refused unless `-X GET` is explicit — and this is not hypothetical, it is the exact shape
  of the search queries in `ENGINEERPROMPT.md`.
- Pagination shipped properly rather than as the stub first written: `getAll` returns
  `{ items, truncated, pages }` so a hit cap is reported, never silently swallowed.
- Live open-issue counts (first page, open, incl. assigned): inspector 64 · fastmcp 80 ·
  pydantic-ai 63 · goose 50 · continue 44 · typescript-sdk 37 · python-sdk 33 · mastra 31 ·
  servers 26 · vercel/ai 11 · stagehand 10 · agents-towards-production 7.

**Deferred:** the no-token atom path was exercised by unit tests over a fixture feed rather than by a
live tokenless run — it is covered in Sprint 3, where the fallback is actually wired in ·
ETag-based CONTRIBUTING drift detection (carried from Sprint 1) now has its client and lands in
Sprint 3.

---

## Sprint 3 — Fetch + normalize candidates
**TL;DR: one `Candidate` shape, deduped and cached, for the whole watchlist.**

- [x] `src/candidate.ts` (CONTRACT): `{ repo, number, title, url, createdAt, updatedAt, comments,
      reactions, labels[], lane, hasLinkedPR, bodyExcerpt, reproPresent, firstSeenAt, personalUse }`
- [x] Filter at fetch: open · unassigned (both `assignee` and `assignees`) · not a PR · plus each
      repo's own `avoid` labels from its policy, matched case-insensitively
- [x] `hasLinkedPR` via the timeline endpoint (`cross-referenced` + source PR still open) — core
      REST, not search; bounded by `--linked-pr-budget` (default 40)
- [x] Contested issues dropped with a logged reason, and the repo's `kept` count reconciled
- [x] Dedupe by `repo#number`; `firstSeenAt` persists in `runs/state.json` so "fresh" means fresh
      to the queue rather than fresh to GitHub
- [x] `runs/<iso>.json` raw artifact per scan — never overwritten
- [x] Policy drift: each repo's CONTRIBUTING SHA recorded per run; a change is reported, and the
      first sighting is a baseline rather than false drift (carried from Sprints 1–2)
- [x] `detectRepro` / `excerpt` heuristics; `ossq scan` wired end to end
- [x] `test/scan.test.ts` — scan-level behaviour against a stub client, offline and deterministic

**Acceptance:** full watchlist scan produces a deduped candidate set · re-running within the cache
window makes zero network calls · a candidate with an open linked PR is excluded and the exclusion
is logged with its reason.
**Acceptance result: PASS** — live scan over 12 repos yields **604 candidates, 0 duplicates**; the
immediate re-run reported **`0 core · 0 search` requests**, entirely from cache; **17 contested
issues** were dropped, each with `"an open PR already references it — contested"` recorded against
its repo. 111 tests green, `tsc --noEmit` clean.

**As-shipped delta:**
- **The REST issues endpoint is PR-dominated, and one page starves the best repos.** Measured on the
  live watchlist: **89 of vercel/ai's first 100 results were pull requests**, 74 of `servers`', 70 of
  mastra's. The first implementation pulled one page and produced **3 candidates from vercel/ai**.
  Added adaptive pagination — pull pages until 60 *non-PR* issues are seen or a 4-page cap is hit —
  which took the run from **332 to 604 candidates**, and vercel/ai from 3 to 42. Sprint 2's finding
  that warm requests are nearly free is what makes this affordable.
- `resolveLinkedPRs` deliberately leaves `hasLinkedPR` as `undefined` beyond its budget or on error.
  Guessing "no" would promote a contested issue to the top of the queue — the worst failure this tool
  has — so unknown stays unknown, and only a confirmed `true` causes a drop.
- Every rejection carries a reason and lands in the run artifact. The exclusion reasons turned out to
  be the most informative output of the whole sprint: `block/goose` drops 45 of ~100 as already
  assigned (they assign heavily), and `mastra` drops 21 as `status: needs triage`, which is exactly
  the label that would have auto-closed a PR.
- The atom fallback is wired as the catch path for a failed REST fetch, and everything it returns is
  marked `degraded` — it carries no labels, no assignee and no comment count.

**Deferred:** the live tokenless atom run (carried from Sprint 2) — the code path is wired and
unit-tested, but forcing a real tokenless run belongs with Sprint 8's live pass · `RepoScan.error`
is declared but never populated; failures currently fall through to the atom path instead.

---

## Sprint 4 — Scoring
**TL;DR: rank by fit, not by ease. One scorer per signal, each independently testable.**

- [x] `src/score/signals.ts` — eight signals, each returning `{ name, points, why }`:
      **stack match** (MCP protocol work highest) · **lane fit** · **freshness** · **contest signal**
      · **reproduction present** · **personal use** · **engagement** · **label gate**
- [x] `src/score/index.ts` composes them; `WEIGHTS` is one exported constant for Sprint 8 tuning
- [x] Hard cap of 10, with an issue-lane floor so the PR lane cannot crowd it out
- [x] Deterministic ranking — ties break on repo then issue number, never on input order
- [x] `test/score.test.ts` — 29 tests

**Acceptance:** each scorer unit-tested against fixtures · scores are explainable — every candidate
carries the `why` list that produced its number · cap enforced.
**Acceptance result: PASS** — every signal has its own tests; a test asserts the total *equals the
sum of its own signals*, so the number can never drift from the reasons; cap and lane floor both
tested. 140 tests green, `tsc --noEmit` clean.

**As-shipped delta:**
- **Maintainer responsiveness was specified as "median time-to-first-maintainer-response on recent
  issues". That is not affordable** — it needs the comments of every recent issue plus each
  commenter's association, which is hundreds of requests per repo per week for a tiebreaker. Replaced
  with an **engagement proxy** computed from data the scan already holds: the fraction of open issues
  carrying at least one comment. Its weakness is stated in the code and in its own `why` string —
  comments include non-maintainer noise, so a chatty community with absent maintainers scores higher
  than it deserves. It is weighted lowest of the eight (8 points against stack match's 30) and
  refuses to score at all below a sample of five.
- Added an eighth signal not in the plan, **label gate**, because Sprint 1's policy data made it
  cheap and it is the single most actionable fact about a candidate: `prs welcome` on fastmcp lifts
  an assignment gate outright, and `help wanted` on the TS SDK means the maintainers have said they
  will not get to it.
- **The issue-lane floor is a correction to the plan's pure score ranking.** Scoring alone would let
  the PR lane fill all ten slots and quietly undo the dual-lane decision, since PR-lane candidates
  score higher by construction. Three slots are reserved; unused PR slots fall back to the issue lane.
- `uncontested` deliberately does not penalise an *unknown* linked-PR status — only a confirmed one.
  Sprint 3's rule that unknown stays unknown has to hold here too, or the bounded linked-PR budget
  would silently demote everything past position 40.

**Deferred:** weight tuning against real output — that is Sprint 8's job, and doing it before the
queue renders would be guesswork · reactions are collected but not yet scored; comment count proved
the stronger contest signal and a second correlated signal would double-count.

---

## Sprint 5 — Queue output
**TL;DR: `CANDIDATES.md` is the deliverable; the terminal render is how it's read.**

- [x] `src/queue/write.ts` → `CANDIDATES.md`: per candidate — link, repo, lane, score + the reason
      for every point, **that repo's rules from the policy data**, its auto-close triggers, and the
      next physical action derived from `prPolicy`
- [x] Two sections, never merged: **PR lane** and **Issue / prompt-submission lane**
- [x] Standing header: the tool found these and acted on none of them, with the guard named
- [x] `src/report/terminal.ts` — inherited language, plus a per-row warning showing the one rule that
      would get that candidate closed if ignored
- [x] `ossq queue` renders the stored queue; `--json` emits it
- [x] `src/queue/store.ts` — `runs/queue.json` for `queue` and the segment, plus `runs/ledger.jsonl`,
      one appended line per scan
- [x] `test/queue.test.ts` — 22 tests

**Acceptance:** `CANDIDATES.md` written with both lanes populated from a real scan · `ossq queue |
cat` and `NO_COLOR=1 ossq queue` emit zero ANSI and zero staging · every candidate shows its repo's
rules · `--json` validates against the candidate schema.
**Acceptance result: PASS** — real scan of 604 candidates produced a 10-entry queue across both
lanes and 6 repos; piped and `NO_COLOR=1` runs both emit **0 ANSI sequences**; every entry carries
its repo's rules, source link and verification date. 164 tests green, `tsc --noEmit` clean.

**As-shipped delta:**
- **The first live queue was 7 of 7 from one repo.** Signals are largely repo-level, so every
  candidate in the strongest repo tied on score and alphabetical tie-breaking handed
  `modelcontextprotocol/servers` the entire PR lane. Added `diversify()` with a per-repo cap of 2,
  falling back to overflow rather than returning a short queue. The lane now spans five repos. A
  queue that offers one repo is not a queue.
- **Freshness was confidently wrong, and the live output is what exposed it.** It scored from
  `max(firstSeenAt, createdAt)` on the theory that "fresh" meant fresh to the queue — so on the
  first run it described an issue opened on **2026-03-11** as *"surfaced within the last week"*.
  That is exactly the kind of assured wrongness that sends someone at a five-month-old ticket
  thinking it is hot. Freshness now measures from `createdAt` only, the decay window widened from 30
  to 60 days, and `firstSeenAt` earns its keep as a separate note — *"new to this queue, but not
  new"* — which is genuinely useful information about an old, quiet issue.
- `nextAction()` is derived from `prPolicy` rather than written per repo, so the instruction cannot
  contradict the policy data: maintainers-only says "do not send a diff, send the prompt",
  `claimComments: forbidden` says "do NOT comment to claim it".
- The terminal row shows one warning per candidate — the single rule that would get it closed
  (`no claiming comments`, `disclosure required`, `issue only — no PR`, `needs assignment`,
  `CLA required`). It is the highest-value thing that fits in a row.

**Deferred:** `--json` emits the stored queue rather than validating against a published schema —
there is no external consumer yet, and inventing one now would be speculative.

---

## Sprint 6 — ccline segment
**TL;DR: the queue becomes ambient instead of a file you forget to open.**

- [x] `segment/queue-segment.ts` — the logic, pure and dependency-free so it is testable without
      ccline installed
- [x] `segment/ccline.mjs` — the thin ccline entry using `createRegistry()` from `ccline-cli/segments`
- [x] Renders `oss 10` in green for a live queue; grey with `(9d old)` once stale; **silent** when the
      queue is empty or missing — a segment with nothing to say says nothing
- [x] Reads one local file. No network in the render path, ever — asserted with the guard's counter.
- [x] Fail-soft per ccline's invariants
- [x] `test/segment.test.ts` — 12 tests

**Acceptance:** `ccline preview` shows the segment with a populated queue and omits it when empty ·
garbage on stdin → `$?` is 0 checked without a pipe in front of it · render path makes zero network
calls (asserted by the guard's call counter).
**Acceptance result: PASS** — live through real ccline:
`ctx 70% left · Opus 5 · main · oss 10`, with `oss 10` green. With the queue file removed the line
becomes `Opus 5` — the segment drops itself rather than printing `oss 0`. Garbage stdin, empty stdin
and a missing queue all exit **0** with **0 bytes to stderr** (exit captured by assignment, no pipe
in front of it). 176 tests green, `tsc --noEmit` clean.

**As-shipped delta:**
- **Split into logic + wiring rather than one file.** `ccline-cli` is not installed in this repo, so
  a single file would have been untestable here and the invariants would have gone unverified until
  Bruno installed it. The pure module is fully tested; the wiring is twelve lines with nowhere to
  hide a bug.
- **Checked a real trap: `ccline.mjs` imports a `.ts` file, and ccline invokes the statusline as
  plain `node file.mjs` with no flags.** Verified empirically that Node 24 strips types by default,
  so this works with no build step. It would *not* work on Node 20, which is this project's stated
  `engines` floor — the statusline path needs Node ≥ 22.18. `ossq doctor` checks it in Sprint 7.
- Verification used a `node_modules/ccline-cli` symlink to `~/Desktop/ccline` rather than adding a
  machine-specific `file:` dependency to `package.json`. Installing it properly is Bruno's call and
  sits in Sprint 10.
- The stale threshold is 8 days, not 7: a weekly job that runs Monday morning should not have its own
  output called stale a few hours before the next run.

**Deferred:** installing the statusline into Claude Code's settings — owner-gated, Sprint 10.

---

## Sprint 7 — Weekly schedule + doctor
**TL;DR: authored and tested, installed by Bruno in Sprint 10.**

- [x] `scripts/launchd/dev.jaamaa.ossq.plist` — Monday 09:00 local, `StartCalendarInterval`, logs to
      `runs/launchd.log`, runs `ossq scan --quiet`, `ProcessType: Background` + `LowPriorityIO`
- [x] `scripts/launchd/install.sh` — `--dry-run` / `--uninstall`, idempotent (boots out before
      bootstrapping so a reinstall replaces rather than stacks), lints the rendered plist, and
      refuses to install against a Node too old to run the job. **Not run by the agent** (Sprint 10).
- [x] Missed-run behaviour documented in the plist itself: launchd runs the job at next wake, and
      both `ossq queue` and the statusline grey out past 8 days, so a late run is visible
- [x] `src/doctor.ts` + `ossq doctor` — eight checks, each with pass/warn/fail and the command that
      fixes it; plus the last ledger entry
- [x] `test/doctor.test.ts` — 13 tests
- [⏭] macOS `osascript` completion notification — deferred, see below

**Acceptance:** `plutil -lint` passes on the plist · `install.sh` is idempotent in a dry-run ·
`ossq doctor` reports every surface, correctly showing the launchd job as *not installed*.
**Acceptance result: PASS** — `plutil -lint` on the rendered plist returns `OK`; `--dry-run` is
stable across repeated runs and reports the resolved node path, repo and schedule; `doctor` reports
all eight surfaces and correctly showed **`warn  weekly job  not installed`** while every other
surface passed. 189 tests green, `tsc --noEmit` clean.

**As-shipped delta:**
- **`StartCalendarInterval` fires in local time**, so the plist needs no timezone field and follows
  daylight saving on its own — which is what actually makes "Monday 09:00 Melbourne" true year-round.
- **The install script refuses to install against Node < 22**, because the job runs `src/cli.ts`
  directly and launchd passes no flags. Without that check the job would install cleanly and then
  fail silently every Monday at 09:00 — the worst possible failure mode for an invisible job.
- launchd hands a job a minimal `PATH`, so the plist sets one explicitly. `gh` lives in
  `/opt/homebrew/bin` and would otherwise not be found, silently degrading every scheduled scan to
  the tokenless atom path.
- **`doctor` exits 0 on warnings and 1 only on failures.** A fresh clone legitimately has no queue
  and no launchd job; making that an error would train the exit code out of meaning anything.
- The Node check is a `fail`, not a `warn` — it is the one condition that breaks both the statusline
  and the weekly job, and it sits *above* this project's own `engines` floor of 20.

**Deferred:** the completion notification — `osascript` from a launchd `Background` job does not
reliably reach Notification Center without additional entitlements, and the statusline segment
already surfaces a new queue ambiently, which was the actual goal. Revisit only if the segment turns
out not to be enough.

---

## Sprint 8 — Live dry-run + tuning
**TL;DR: run it for real, then fix what the real output reveals.**

- [x] Full live cold scan against the whole watchlist; raw run artifact captured
- [x] Policies re-verified: all 12 CONTRIBUTING SHAs recorded and compared per run; **no drift**
      since the Sprint 1 reading (same day), so `verifiedAt` dates stand
- [x] `scripts/signal-spread.ts` + `npm run signal-spread` — measures how much each signal actually
      discriminates, **across the whole pool rather than the queue**
- [x] Scoring tuned against that measurement (two dead signals found and fixed — see below)
- [x] Zero 403s across a full cold run; 76 core requests, 0 search, 0 backoffs
- [x] The live tokenless atom path finally exercised — and found to be dead (carried from Sprints 2–3)
- [x] `RepoScan.error` now populated instead of declared-and-unused (carried from Sprint 3)

**Acceptance:** a real `CANDIDATES.md` with ≥5 candidates Bruno would plausibly act on, both lanes
represented · zero 403s · policies re-verified with fresh `verifiedAt` dates.
**Acceptance result: PASS** — 10 candidates across both lanes and 6 repos, led by
`typescript-sdk#2619` (v2 versionNegotiation / `server/discover`), `typescript-sdk#2637` (Tasks
extension `tools/call`), `servers#4629`, `python-sdk#3281` (streamable_http early response) and
`inspector#1973`. Zero 403s. 191 tests green, `tsc --noEmit` clean.

**As-shipped delta:**
- **`https://github.com/{owner}/{repo}/issues.atom` is dead.** `ENGINEERPROMPT.md` records it as the
  zero-auth fallback — "every repo exposes" it. Tested live: **HTTP 406 Not Acceptable** for
  `modelcontextprotocol/inspector`, `vercel/ai` and `br9704/ccline`, with any `accept` header or
  none. Atom itself still works (`releases.atom` and `commits/main.atom` both return 200), so this
  is the issues feed specifically being withdrawn. **A token is now effectively required.** The unit
  tests passed throughout because they parse a synthetic fixture — only running the live path found
  it. The module is kept (it costs nothing and would resume working), but it now reports *why* it
  failed, and `doctor`'s no-token warning says so.
- **`RepoScan.error` is now populated.** Before this, a repo whose REST fetch failed fell through to
  a fallback that returns nothing, and reported `0 kept` — indistinguishable from a repo with no open
  issues. Failed repos now print `FAILED — <reason>`.
- **Two signals were measured to be dead, and the measurement is what found them:**
  1. `comments < 3` awarded full marks to **81% of 603 candidates**. That is not a signal, it is a
     constant. Now graduated: 0 comments full · 1–2 at 60% · 3–5 at 25% · 6+ nothing. Most common
     bucket fell from 81% to 48%.
  2. The MCP keyword list contained `"tool"`, `"prompt"` and `"resource"` — words in nearly every
     issue in an MCP repo, so the system's strongest signal (30 points) fired almost universally.
     Replaced with actual wire-protocol vocabulary (`server/discover`, `tools/call`, `_meta`,
     `streamable http`, `jsonrpc`, …). The queue visibly improved: it now leads with genuine protocol
     issues instead of "Log exceptions in tool calls".
- **Measuring on the queue would have found neither.** The top ten all score high by construction, so
  every signal looks saturated. `signal-spread.ts` measures the pool, which is why it works.
- `laneFit` was found to be a near-constant too — 91% get the full 25, because ten of twelve repos
  have a PR lane — but it is **kept deliberately**: the two lanes print side by side with their
  scores, and without it those numbers would not be comparable. Documented in the code rather than
  silently left as noise.
- Score spread after tuning: min 54 · p25 77 · p50 88 · p75 99 · max 125.

**Deferred:** `record_verification` to Aethereum — MCP tools still not loaded this session; the run
artifact under `runs/` is the evidence and is committed.

---

## Sprint 9 — Contribution assets
**TL;DR: the templates that make the human half fast and in his own voice.**

- [x] `templates/issue-bug.md` — repro-first, with a per-repo section for the fields each one
      actually requires (inspector's client/version/transport + version label, vercel/ai's minimal
      repro, pydantic-ai's Logfire trace, goose's write-it-yourself rule)
- [x] `templates/issue-prompt-submission.md` — inspector's "I fixed it locally" path, including
      *why* the prompt is worth more to them than the diff, and the Discord door
- [x] `templates/pr-description.md` — with the first-line linkage each repo checks for, a disclosure
      block, and a pre-flight checklist
- [x] `CHECKLIST.md` — the whole per-contribution workflow, one page
- [x] `templates/VOICE.md` — the tells table, the disclosure guidance, and the read-it-back test
- [x] `test/templates.test.ts` — 13 tests asserting the templates agree with `watchlist.json`

**Acceptance:** templates exist for both lanes and match each target repo's required fields ·
`CHECKLIST.md` is a page Bruno can follow without re-reading the brief.
**Acceptance result: PASS** — both lanes covered; a test derives the requirements *from the policy
data* and asserts the templates carry them, so every disclosure requirement, claiming-comment ban,
version label, co-authorship credit and CLA in `watchlist.json` is provably present in the prose.
204 tests green, `tsc --noEmit` clean.

**As-shipped delta:**
- **The templates are tested against the watchlist, which was not in the plan.** They restate policy
  facts in prose, and prose drifts. If the queue says "disclosure required" and the PR template has
  quietly lost that line, the tool has actively misled its user. The tests derive the list of
  requirements from `watchlist.json` rather than hard-coding it, so adding a repo with a CLA or a
  claiming-comment ban fails the suite until the templates cover it.
- Added `templates/VOICE.md` as its own file rather than a section. It is the asset most likely to
  be read on its own before writing anything, and burying it inside a PR template would have hidden
  it exactly when it matters.
- The prompt-submission template argues *why* inspector wants the prompt (their pipeline, their
  design system, their ≥90% coverage gate) instead of just instructing. Following a rule you
  understand is more reliable than following one you have been told.
- `CHECKLIST.md` closes on the maintainership path rather than on the mechanics, because that is the
  highest-value move available and the easiest to never get round to.

**Deferred:** `contributed.md` is referenced by the checklist but not created — it should be written
by the first real contribution, not pre-seeded with an empty table.

---

## Sprint 10 — OWNER-GATED (deferred to the very end, by directive)
**TL;DR: everything that needs Bruno personally. The agent prepares; it does not act.**

Nothing here is done by the agent. Each item is staged so Bruno's step is one action.
**`HANDOFF.md` holds the staged version of everything below** — commands, links, and the first
candidate with its reasoning.

- [⏭] Install the launchd job — `./scripts/launchd/install.sh`. **Attempted; blocked by the Claude
      Code permission classifier**, which is the correct outcome: installing a persistent background
      job on Bruno's machine is his call. Dry-run verified, plist lints clean, installer is idempotent
      and refuses a too-old Node. One command for him.
- [⏭] Wire the statusline into Claude Code settings. **Not done, and it should not be:** there is a
      real conflict only Bruno can resolve. His *user* settings run `@cometix/ccline`; this project's
      `.claude/settings.json` already runs the **Aethereum** statusline, installed by `aethereum init`
      in Sprint 0. Wiring the `oss` segment means replacing one of two statuslines he actively chose.
      The segment is verified working; the settings JSON is in `HANDOFF.md`.
- [⏭] Decide: does this repo ever go public? **Decision deferred, and the safe default is already in
      force** — `git init`, no remote, nothing published. Both sides of the argument are written out in
      `HANDOFF.md`. Nothing depends on it, and changing it later costs one command.
- [~] Join the MCP Contributor Discord, say hello in `#inspector-dev`. **Prepared to the last step:**
      `drafts/inspector-dev-intro.md` has a message ready to paste, an alternative opener for once you
      have your own filed issue to point at, and notes on why each line is there. **Posting it is
      yours and cannot be otherwise** — an agent introducing itself as a person in a maintainer
      community would cost exactly the relationship this is meant to start.
- [~] Attend a community call (meet.modelcontextprotocol.io). **Prepared:** link and the advice that
      matters (turn up, listen, put the recurring slot in the calendar rather than deciding weekly).
      Attending is a human being present in a meeting.
- [x] Pick the first candidate; follow that repo's rules exactly. **Done** — picked
      `modelcontextprotocol/typescript-sdk#2619`. Their CONTRIBUTING exempts straightforward bug fixes
      with tests from the issue-first step, and the issue is unassigned with zero comments, so **no
      comment was required and none was posted.** Recommendation was:
      `modelcontextprotocol/typescript-sdk#2619` — protocol work, `v2`, 0 comments, reproduction
      described, in the one Tier-1 repo with a real merged-PR lane, and it qualifies for their
      "straightforward bug fix with tests" exemption from issue-first.
- [~] Reproduce → failing test → fix → full suite → **PR: Bruno submits.** The engineering half is
      **done**, which is what "agent pairs, human submits" meant. In `drafts/mcp-sdk-2619/`:
      `fix.patch` (6 files, +225) and `PR.md` (apply/submit commands + the PR body).
      Reproduced from source · 9 tests written failing first, then passing · `packages/client`
      **794 passing, up from 785, no regressions** · `tsc --noEmit` clean · lint clean after the
      project's own `lint:fix` · the 3 build-dependent test files that fail were **verified to fail
      identically on a clean checkout**, so they are environmental.
      The fix follows the codebase's own `authSeam.ts` provenance idiom rather than sniffing error
      types — that file states the rule explicitly, and a type check would also catch a genuine
      network failure that threw a `SyntaxError`.
      **Submitting the PR is Bruno's**, and `src/guard.ts` makes this tool incapable of it.
- [x] Aethereum: `share_intent` / `declare_contract` / `record_verification` for Sprints 0–9.
      **DONE in Sprint D** — the MCP tools loaded for the first time. Four contracts declared with
      behavioural conformance specs (`ContributionPolicy (watchlist.json)`, `Candidate`,
      `CANDIDATES.md format`, `ccline segment: oss`), seven decisions recorded with their reasons,
      and eleven verifications (one per sprint gate 0–9, plus Sprint D). The original note follows.
      **Was: not executable from that session** — re-checked at close: the MCP tools are absent,
      and `.claude/settings.json` lists `aethereum` under `enabledMcpjsonServers`, so they load on the
      *next* session. Every sprint's As-shipped delta holds what those calls would have carried, and
      the evidence is committed under `runs/`.
- [~] Adjacent, from the brief: the Aethereum MCP contract-negotiation architecture writeup; an
      **Engineering** section in the Sentinel / Poke AI / Aethereum READMEs. **Drafted** in
      `drafts/aethereum-contract-negotiation.md`: the angle, the four-tool state machine read from
      `mcp.ts`/`lexicon.ts`, the three design forks worth arguing, the framing against the 2025–26
      backlash, and the README skeleton. **The production war stories are deliberately left blank**
      and marked `[BRUNO]` — they are the whole value of the piece and inventing them would hollow it
      out. Four specific candidate incidents are listed as questions, derived from what the code
      defends against.

**Acceptance:** owner-gated — closes when Bruno says it closes.
**As-shipped delta:** Worked to the boundary rather than stopping at it. Of the nine items: one was
**drafted** (the adjacent writing), one is **already in its correct state** (private repo), one was
**attempted and refused by the permission layer** (launchd install), one is **blocked by a real
conflict only Bruno can resolve** (two existing statuslines), one is **not executable from this
session** (Aethereum MCP tools absent, load next session), and four are irreducibly his — joining a
Discord, attending a call, commenting on an issue, opening a PR.
The last two are things `src/guard.ts` makes this tool physically incapable of doing. That is the
design working, not a gap in it: an agent that comments and opens PRs is the exact pattern
`ENGINEERPROMPT.md` documents maintainers banning, and `modelcontextprotocol/python-sdk` bans from
the org for. `HANDOFF.md`
was added so the handover is one page rather than an archaeology exercise across the masterplan.
*(Sprint D repair: a duplicated clause left here by an in-place edit was removed — it restated the
preceding two sentences verbatim. Nothing else in this block was touched. `HANDOFF.md` itself was
deleted in Sprint D by owner decision; it is recoverable at `git show 4fb603b:HANDOFF.md`, and its
nine items are the nine above.)*
**Deferred:** everything above, to Bruno, by directive.

---

## Sprint D — Documentation
**TL;DR: make the repo read well to a stranger, and find out it cannot be published yet.**

Run from `DOCS-ENGINEERPROMPT.md`, a project-agnostic pass dropped into nine repo folders on
2026-08-15. Owner decisions taken at the top of the sprint: **repo goes public** · cite
`typescript-sdk#2619` as *prepared and verified locally, never submitted* · **delete `HANDOFF.md`**
· canonical URL `github.com/br9704/oss-contributions`.

Worked by two sessions concurrently after a collision was detected nine minutes in. Split agreed
over the session bus and honoured: the peer session owned `README.md`, `PROJECT.json` and `docs/**`;
this session owned repo hygiene, `.github/`, pruning, `HANDOFF.md` and this block.

### Repo hygiene and the defects the docs pass exposed
- [x] `package.json` `bin` pointed at `./dist/cli.js`; the build emits `dist/src/cli.js` because the
      build include spans `src/` and `segment/`. **A global install has never produced a working
      binary.** Corrected, and a `prepare` script added so `npm link` builds first.
- [x] `engines.node` said `>=20` while `src/doctor.ts` hard-**fails** below 22 — the statusline and
      the launchd job execute TypeScript directly and launchd passes no flags. A Node 20 user
      installed cleanly and then failed `doctor`. Floor raised to `>=22.18.0`, matching the check.
- [x] `scripts/**/*.ts` added to the `tsconfig` include. Both scripts are npm entry points and were
      outside `npm run typecheck` entirely. **It caught a defect on the first run** — `rank`
      imported but never used in `scripts/signal-spread.ts`.
- [x] `repository` / `homepage` / `bugs` added to `package.json`. `LICENSE` (MIT) already matched.
- [x] `.github/workflows/ci.yml` — the workflow behind the README's badge. Beyond typecheck and
      tests it asserts three things this project actually cares about: the guard test as its own
      named step, `PLAYBOOK.md` regenerating byte-identically from `watchlist.json`, and the
      statusline exiting 0 with an empty stderr on garbage input. All three verified locally first.
- [x] Deleted `HANDOFF.md` per owner decision. Recoverable at `git show 4fb603b:HANDOFF.md`; its
      nine items are Sprint 10's nine items, which is where they now live.

### Unbounded growth — found by the audit, not by the brief
- [x] `runs/` was 6.1 MB and `.cache/` 15 MB with **no pruning anywhere in the codebase**. The
      weekly launchd job runs unattended, so both grew forever. `pruneRunArtifacts` keeps the newest
      12 artifacts (a quarter of weekly runs; artifact names are ISO timestamps, so lexicographic
      sort *is* chronological — no `stat`, no clock) and can never touch `ledger.jsonl`,
      `queue.json` or `state.json`. `DiskCache.prune` drops entries past 30 days.
- [x] Both are fail-soft: a scan that cannot tidy up is still a good scan. `test/prune.test.ts` —
      9 tests, including that the ledger survives a prune to `keep=1`.
- [x] `.gitignore`: `runs/` → `runs/*` + `!runs/ledger.jsonl`. **`CLAUDE.md` claimed "evidence is
      committed under `runs/`" and it was not** — the whole directory was ignored and `git ls-files
      runs` returned nothing. The ledger is the one file the README's numbers point at, so it is now
      genuinely committed.

### Blocked
- [⏭] Publish the repo — **hard-blocked, and this is the sprint's real finding.** A live Aethereum
      bearer token is committed in `.mcp.json`, `opencode.json`, `.cursor/mcp.json` and
      `.vscode/mcp.json`. All four are tracked and the token is in the current HEAD tree, entering
      at the first commit (`126d158`), so it is in every one of the 15 commits. The room join code
      `REDACTED` is additionally in `masterplan.md` and was in `HANDOFF.md`. **Nothing may be pushed
      until the token is rotated and history purged.** Neither session executed the purge: it is a
      destructive history rewrite plus a credential rotation only Bruno can perform, and the peer
      session had already been refused it by the permission classifier — routing it through this
      session would have been permission laundering. Exact commands handed to him instead.

**Acceptance:** README and `PROJECT.json` exist and every number in them resolves to a committed
artifact · `tsc --noEmit` + tests green · CI workflow steps verified locally · repo hygiene complete
· no secret publishable.
**Acceptance result: PASS on the documentation and hygiene work; the publish step is correctly
blocked.** `tsc --noEmit` exit 0 · **213 tests green across 12 files** (was 204 across 11; +9 from
`test/prune.test.ts`) · all three CI assertions run and pass locally · `PLAYBOOK.md` regenerates
byte-identically. The secret is found, verified independently by both sessions, and escalated rather
than worked around.

**As-shipped delta:**
- **The documentation pass was worth running for the defects it found, not for the prose.** Four
  real bugs — a `bin` path that had never worked, an `engines` floor two majors below what the code
  requires, two npm entry points outside the typecheck, and no pruning at all in a job designed to
  run unattended forever — plus a documentation claim (`runs/` evidence committed) that was simply
  false. None were visible from inside the sprints that shipped them; they surfaced only when
  someone asked "can a stranger run this and check the numbers?"
- **A concurrency collision was the other finding.** Two sessions began the same brief in the same
  directory nine minutes apart. It was caught by noticing `docs/evidence/` files appearing with
  timestamps seconds old, then confirmed against the session list. The split was negotiated over the
  session bus and held; the peer was also told mid-flight that the test count had moved 204 → 213 so
  its evidence capture would not go stale. Worth recording because the failure mode — two agents
  silently overwriting each other's README — would have looked like nothing at all.
- Deviation from the brief, deliberate: §4.3 says to delete "agent handoff notes that duplicate the
  masterplan". `HANDOFF.md` was deleted on owner instruction, but it did **not** duplicate the
  masterplan — it was the only consolidated statement of the owner-gated items. The concern was
  raised, the owner chose deletion, and the content is preserved in git history and in Sprint 10.
- Aethereum sync for Sprints 0–9, owed since Sprint 0 and listed under the cross-cutting definition
  of done, was **paid off in this sprint** — the MCP tools loaded for the first time. Four contracts
  declared (`ContributionPolicy`, `Candidate`, `CANDIDATES.md format`, `ccline segment: oss`), each
  with a behavioural conformance spec; seven decisions recorded with their reasons; ten sprint-gate
  verifications recorded with evidence pointers.
- One masterplan repair: a duplicated clause in Sprint 10's As-shipped delta, left by an in-place
  edit, was removed. Noted inline there rather than silently.
- **The CI workflow found, on its very first push, that the statusline invariant had never actually
  held.** This is the most interesting defect of the sprint, and it was found by a check written in
  this sprint to verify something everyone believed was already true. `segment/ccline.mjs` imported
  four `ccline-cli` modules **statically**, and `ccline-cli` exists on this machine only as a
  `node_modules` symlink created for the Sprint 6 verification. On a clean checkout the process died
  with `ERR_MODULE_NOT_FOUND` — **exit 1, with a stack trace on stderr**, which is the exact opposite
  of the invariant inherited from `ccline`: *a broken segment must never disturb a Claude Code
  session.* Every verification either session ever ran, including Sprint 6's, was on a machine where
  the dependency happened to be installed, so the evidence was real but incomplete. Fixed by making
  every import dynamic and moving it inside the `try`. Re-verified independently, both directions:
  with `node_modules/ccline-cli` moved away, garbage on stdin gives **exit 0, zero bytes of stderr,
  zero bytes of stdout**; with it restored, the segment renders `oss 10` as before. CI green at
  `827dea0`.
  The lesson generalises past this repo: **a fail-soft guarantee verified only on the developer's
  machine is not verified.** The invariant needed a machine that had never had the dependency, and CI
  was the first such machine.
- **Policy drift detection fired for real, on its second-ever live run**, and this is the best thing
  in the sprint. The 2026-08-15 re-scan found `modelcontextprotocol/python-sdk` had changed its
  CONTRIBUTING since the 2026-08-14 reading — SHA `b0fb9fa` → `0925132` — and the queue printed the
  re-read warning above its footer. Sprint 3 built that feature and Sprint 8 could only confirm *no*
  drift; it had never had positive evidence until now. Captured in `docs/evidence/scan-summary.json`
  under `driftDetected`. **Consequence: python-sdk's stored `verifiedAt` of 2026-08-14 is now older
  than the document it describes, so that policy needs a human re-read before anyone acts on a
  python-sdk candidate.** This is the mechanism working exactly as designed — the whole point of
  storing a `sourceUrl` and a `verifiedAt` is that a rule can be re-checked rather than trusted.
- The 2026-08-15 run also re-derived every published number: 594 considered (was 603), 10 queued,
  7 PR / 3 issue across 6 distinct repos, 2287 fetched, 1693 excluded — **1430 of them pull requests,
  63%**, which is the clearest evidence yet for the Sprint 3 finding that the REST issues endpoint is
  PR-dominated. 76 core requests, 58.1s, 0 failed repos, 0 degraded. Day-over-day comparison is
  preserved in `exclusions.json` under `comparisonWithPreviousDay`, so either day is citable as long
  as it is dated.
- `typescript-sdk#2619` fell out of the top ten on the new run — not excluded, not contested, just
  displaced by two newer protocol issues in the same repo under the per-repo diversity cap. The
  prepared fix is unaffected and still uncontested. Worth noting because it is the diversity cap
  doing its job on the very candidate that motivated it.

- **Two attributed quotes were wrong, and were caught by verifying them live rather than by
  re-reading our own notes.** `modelcontextprotocol/inspector`'s CONTRIBUTING was being quoted as
  *"Pull requests against this repository are opened by the repo maintainers only"* — **a sentence
  that is not in their document.** Replaced with the verbatim text everywhere it appeared. And
  `jlowin/fastmcp` now 301s to `PrefectHQ/fastmcp`, so the queue had been rendering the wrong org on
  a page about that repo's own rules. Both fixed. A fabricated quote attributed to a named project,
  in a public repo, about the exact maintainers this project wants to work with, is the worst
  failure mode available to it — worse than any bug in the scanner.

**Deferred:** publishing the repo, and everything it gates — the GitHub remote, the repo description
and topics, and the CI badge actually resolving. All wait on the token purge and rotation.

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
*"We accept issues, not pull requests. Design and implementation are done by the maintainers. If
you've already built a fix or feature locally, share the prompt you used to produce it — not the
source code. This applies to everyone outside the repo maintainers, including organization members
who happen to have write access to this repository."* Resolution (owner-approved):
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
