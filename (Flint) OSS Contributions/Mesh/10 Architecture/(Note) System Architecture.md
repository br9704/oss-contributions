---
id: 0ac358a9-3bee-4bb2-bc51-6f58f937585b
title: "System Architecture"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/src"
---

# System Architecture

**One process, one direction, one choke point.** Data flows from a validated policy file
through a guarded network layer into a scorer and out to a markdown file. Nothing flows
back to GitHub, and that is enforced structurally rather than by convention.

```mermaid
flowchart TB
    WL["watchlist.json<br/>12 repos: lane, policy, verifiedAt<br/>+ 3 dated exclusions"]
    SCHEMA["policy/schema.ts + load.ts<br/>typed, validated, staleness-checked"]
    PB["PLAYBOOK.md<br/>generated, byte-compared in a test"]

    CLI["cli.ts — commander<br/>scan · queue · rules · doctor"]
    SCAN["scan/scan.ts<br/>paginate toward 60 non-PR issues<br/>drop assigned, avoid-labelled, contested"]
    CAND["candidate.ts<br/>one normalised shape"]
    SCORE["score/signals.ts + index.ts<br/>8 signals · cap 10 · issue floor 3 · per-repo cap 2"]

    GUARD{{"guard.ts<br/>GET and HEAD only<br/>https only<br/>api.github.com + github.com only<br/>gh allowlist: api, auth token, auth status"}}
    GOV["github/governor.ts<br/>core 120ms, search 10s<br/>backoff, reserve last 100"]
    CACHE["github/cache.ts<br/>ETag on disk, corrupt entry is a miss"]
    ATOM["github/atom.ts<br/>zero-auth fallback — DEAD, HTTP 406"]
    GH[("GitHub REST API")]

    MD["CANDIDATES.md<br/>the deliverable"]
    STORE["runs/queue.json<br/>runs/ledger.jsonl<br/>runs/&lt;iso&gt;.json"]
    TERM["ossq queue<br/>terminal render"]
    SEG["segment/ccline.mjs<br/>statusline: oss 10"]
    HUMAN(["a human reads it<br/>and decides"])

    WL --> SCHEMA --> PB
    SCHEMA --> SCAN
    CLI --> SCAN --> CAND --> SCORE
    SCAN -->|"every request"| GUARD
    GUARD --> GOV --> CACHE --> GH
    GUARD -.dead.-> ATOM
    SCORE --> MD
    SCORE --> STORE
    STORE --> TERM
    STORE --> SEG
    MD --> HUMAN
    TERM --> HUMAN
    SEG --> HUMAN

    style GUARD stroke-width:3px
```

## The two decisions that carry the design

**The guard is a module, not a rule.** Every request routes through `guardedFetch`, which
forces the method, counts the call so a test can assert a code path touched the network
zero times, and refuses `gh api` with field flags unless `-X GET` is explicit. An
instruction can be forgotten or overridden. See [[(Note) The Guard]].

**Policy lives in a validated data file that generates its own documentation.**
`PLAYBOOK.md` is a pure function of `watchlist.json`, and a test regenerates and
byte-compares it. Both decisions exist because the failure they prevent is quiet: an agent
that starts writing, or a playbook that promises a rule the scanner stopped enforcing,
would each look fine right up until the contribution is closed on sight.

## The network layer, measured rather than assumed

Core REST plus conditional requests is the primary path. GitHub's `search/issues` is a
narrow, throttled supplement that returns `degraded: true` rather than throwing, so it can
never take down a scan.

That inversion was measured. `search/issues` tripped a secondary rate limit after roughly
**three** calls even spaced four seconds apart, while core sat at **4997 of 5000**.

`governor.ts` spaces core requests at **120 ms** and search at **10 s**, applies backoff,
and reserves the last **100** units of budget. Budget is read from `x-ratelimit-*` response
headers, **not** from GitHub's `/rate_limit` endpoint — that endpoint was measured to be a
lagging view, reporting `remaining: 4810` and not moving across a dozen real requests while
the headers on those same responses decremented correctly.

`cache.ts` stores ETags on disk in `.cache/`. A corrupt entry is treated as a miss rather
than an error. This is why a re-scan six minutes after a cold one costs **0** requests.

## The module map

| Module | Responsibility |
|---|---|
| `src/brand.ts` | The one name constant, so a rename is one line |
| `src/guard.ts` | The read-only invariant. The spine. |
| `src/cli.ts` | commander wiring for the four commands |
| `src/doctor.ts` | Eight environment and wiring checks |
| `src/github/client.ts` | Core REST fetch, paging, ETag handling |
| `src/github/governor.ts` | Rate spacing, backoff, budget reserve |
| `src/github/cache.ts` | On-disk ETag cache, corrupt-is-a-miss |
| `src/github/search.ts` | Throttled search supplement, degrades rather than throws |
| `src/github/atom.ts` | Zero-auth feed fallback. Wired, tested, **dead** — HTTP 406. |
| `src/candidate.ts` | The normalised `Candidate` shape |
| `src/policy/schema.ts` | The `ContributionPolicy` type |
| `src/policy/load.ts` | Validation and staleness checking, 44 lines |
| `src/policy/playbook.ts` | The `PLAYBOOK.md` generator, 190 lines |
| `src/score/signals.ts` | The eight scorers and their weights |
| `src/score/index.ts` | Cap, issue-lane floor, per-repo diversification |
| `src/scan/scan.ts` | The scan orchestration |
| `src/scan/state.ts` | `runs/state.json` — first-seen tracking, drift SHAs |
| `src/scan/artifact.ts` | The per-run JSON artifact and pruning |
| `src/queue/store.ts` | `runs/queue.json` read and write |
| `src/queue/write.ts` | The `CANDIDATES.md` writer |
| `src/report/style.ts` | Colour, TTY and `NO_COLOR` / `CI` detection |
| `src/report/terminal.ts` | The terminal render |

## Related

[[(Note) The Guard]] · [[(Note) The Scoring Model]] · [[(Note) Source Tree]] ·
[[(Note) External Services]] · [[(Note) Locked Decisions]]
