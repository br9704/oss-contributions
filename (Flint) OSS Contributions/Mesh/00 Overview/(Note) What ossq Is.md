---
id: 5d1fffc4-d402-4ad0-9ad2-fbb6bcbafd84
title: "What ossq Is"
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

# What ossq Is

**A read-only triage engine for open-source contribution opportunities.** It answers one
question once a week: *of everything currently open across twelve repos, which ten issues
should Bruno actually look at?* It answers it in a markdown file and then stops.

The repo is named `oss-contributions`. The tool inside it is named `ossq`, and `ossq` is
what appears on the CLI, in `package.json`, and in `PROJECT.json` as slug `ossq`.

## The pipeline, in order

1. **Read `watchlist.json`.** 12 repos, each with a lane, a PR policy, a claiming-comment
   rule, a disclosure requirement, label rules, auto-close triggers, CLA status, a source
   URL and the date the policy was last verified. Plus 3 explicitly excluded repos with
   dated reasons. See [[(Note) The Watchlist]].
2. **Fetch.** Core GitHub REST with conditional requests, behind a rate governor and an
   on-disk ETag cache. Paginates *toward a target of 60 non-PR issues per repo*, because
   the issues endpoint is PR-dominated.
3. **Filter.** Drops assigned issues, avoid-labelled issues, and contested issues that
   already have a linked open PR.
4. **Normalise.** Everything becomes one `Candidate` shape.
5. **Score.** Eight signals, each independently testable, each carrying the sentence that
   explains its own points. See [[(Note) The Scoring Model]].
6. **Cap.** Ten candidates, three slots reserved for the issue lane, at most two per repo.
7. **Write.** `CANDIDATES.md`, plus `runs/queue.json`, an appended line in
   `runs/ledger.jsonl`, and a full run artifact at `runs/<iso>.json`.
8. **Surface.** `ossq queue` renders it in the terminal; `segment/ccline.mjs` renders
   `oss 10` in a ccline statusline.

Every single request in step 2 passes through [[(Note) The Guard]], which throws on any
method that is not GET or HEAD and any host that is not GitHub.

## The two lanes

The design decision that carries the project. Not every repo wants a patch.

| Lane | Means | Repos |
|---|---|---|
| `pr` | An outsider's PR can merge | typescript-sdk · servers · mastra · continue · stagehand · agents-towards-production |
| `issue` | The contribution *is* the issue; PRs are unwelcome or maintainer-only | inspector · vercel/ai · goose |
| `both` | Either, depending on the issue's labels | fastmcp · pydantic-ai |

`modelcontextprotocol/inspector`'s CONTRIBUTING is the reason the lane model exists:

> We accept issues, not pull requests. Design and implementation are done by the
> maintainers. If you've already built a fix or feature locally, share the prompt you used
> to produce it — not the source code.

And it applies to everyone outside the maintainer team, *"including organization members
who happen to have write access."* The original brief named inspector as the **entry repo
for merged pull requests**. Reading the live CONTRIBUTING file broke that plan on day one,
and the success metric changed from "1–2 merged PRs a month" to "1–2 landed
contributions", where a merged PR, a maintainer-shipped fix on an issue you filed, and a
reproduced prompt submission all count.

## Policy is data, not prose

`watchlist.json` is the only place a repo's rules exist. `PLAYBOOK.md` — **416 lines** — is
*generated* from it, and `test/policy.test.ts` regenerates it and compares byte-for-byte
with the committed file. Documentation cannot drift from what the scanner enforces.

`templates/` is tested the same way: `test/templates.test.ts` derives each repo's
requirements from the watchlist and asserts the prose carries them, so a disclosure
requirement cannot quietly fall out of a template while the queue still promises it.

## What it is not

- **Not a general-purpose issue recommender.** Scoring is tuned to one contributor's shipped
  experience. MCP protocol work scores highest because that is what Bruno has built.
- **Not automated contribution.** It cannot post. That is the entire design.
- **Not validated.** No queued candidate has yet become a merged PR or a maintainer-shipped
  fix. See [[(Note) Honest State]].

## Related

[[(Note) The Guard]] · [[(Note) The Scoring Model]] · [[(Note) System Architecture]] ·
[[(Note) The Watchlist]] · [[(Note) Command Surface]] · [[(Note) Honest State]]
