# Evidence

Every number in the repo's `README.md` resolves to a file in this directory, or to the source file
named beside it. These are extracts from real runs, not summaries written by hand.

The full raw run artifacts (`runs/<iso>.json`, ~700 KB each — they contain every fetched issue body)
stay out of git; `ossq scan` writes one per run and never overwrites one. What is committed here is
the part a stranger needs to check a claim.

| File | What it is | Produced by |
|---|---|---|
| `scan-summary.json` | Per-repo fetch/keep/page counts and request totals for one cold and one warm scan of the full watchlist | `ossq scan`, extracted from `runs/2026-08-14T13-12-35-437Z.json` and `runs/2026-08-14T13-18-13-234Z.json` |
| `exclusions.json` | Every reason a fetched issue was dropped, with counts, across the whole cold run | same artifact, grouped by reason |
| `signal-spread.txt` | How much each of the eight scoring signals actually discriminates across the pool | `npm run signal-spread` (`scripts/signal-spread.ts`) |
| `ledger.jsonl` | One line per scan ever run on this machine: considered, queued, lane split, contested, requests | `ossq scan` appends, via `src/queue/store.ts` |
| `test-run.txt` | The test suite and typecheck, verbatim | `npm test` and `npx tsc --noEmit` |

## The one number that is not here

`packages/client` **794 tests passing, up from 785** is from `modelcontextprotocol/typescript-sdk`,
not from this repo. It is the result of applying a prepared patch for
[issue #2619](https://github.com/modelcontextprotocol/typescript-sdk/issues/2619) to a checkout of
that project and running its own suite. The patch and its verification log are held locally and are
not part of the published tree; the sprint record is in `masterplan.md`, Sprint 10.
