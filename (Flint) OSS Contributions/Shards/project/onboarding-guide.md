---
id: 3e027ac7-f77b-471b-9de2-114897e87505
title: "onboarding-guide"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions"
---

# onboarding-guide

**Bring a new agent or a new person to competence on `ossq` in about ten minutes.** Follow
it in order; do not read the whole vault.

## Minute 0 — the three facts that stop mistakes

1. **The repo is PUBLIC** at `github.com/br9704/oss-contributions`. Pushing publishes to an
   audience of open-source maintainers whose good opinion is the point of the project.
2. **2 files and 1 commit are uncommitted, in one copy.** → [[(Note) Uncommitted Work]]
3. **The guard is the product.** The tool cannot write to GitHub, and that is enforced in
   `src/guard.ts` plus 23 tests, not in a prompt. → [[(Note) The Guard]]

## Minutes 1–3 — what it is

Read [[(Report) Project Summary]]. If you want the pipeline in more detail, read
[[(Note) What ossq Is]].

One line: **it scans 12 repos every Monday, scores their open issues, writes a 10-item
shortlist to `CANDIDATES.md`, and a human decides.**

## Minutes 4–6 — how it works

[[(Note) System Architecture]] for the diagram and the module map. Then whichever of these
matches your task:

| Task | Read |
|---|---|
| Changing what gets scored | [[(Note) The Scoring Model]] |
| Adding or editing a watched repo | [[(Note) The Watchlist]] — and remember `PLAYBOOK.md` is generated |
| Touching anything that fetches | [[(Note) The Guard]] first, always |
| Changing the CLI | [[(Note) Command Surface]] |
| Changing the schedule | [[(Note) The Weekly Job]] |

## Minutes 7–8 — get it running

[[(Note) Install and Run]]. Short version:

```bash
npm install && npm run ossq -- doctor
```

Node **≥ 22.18**, an authenticated `gh`, no `.env` file.

⚠️ **Do not run `ossq scan`** to look around. Use `ossq queue`.

## Minutes 9–10 — what is actually true right now

[[(Note) Honest State]] and [[(Report) Gaps & Questions]]. In particular: the ranking model
has never been validated against a real outcome, and the repo's own `CLAUDE.md` and
`masterplan.md` carry four claims that are now wrong.

## Before you write code

- `npx tsc --noEmit` and `npm test` must both be green before anything closes.
- `PLAYBOOK.md` regenerates from `watchlist.json`. Never hand-edit it.
- Every public-facing claim about a repo's rules carries a `sourceUrl` and a `verifiedAt`.
- No ANSI, no staging, no spinner when piped, under `NO_COLOR`, or under `CI`.
- If `test/guard.test.ts` fails, stop. Nothing else matters.

## Related

[[(Report) Project Summary]] · [[(Note) What ossq Is]] · [[(System) Flint Init]] ·
[[(Map) Master Map]]
