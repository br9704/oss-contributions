---
id: 65e9d46c-e01a-4e8d-bc53-145efe414f9d
title: "The Watchlist"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/watchlist.json"
---

# The Watchlist

**12 repos scanned, 3 explicitly excluded, all verified on 2026-08-14.** `watchlist.json` is
**19,912 bytes** and is the only place a repo's rules exist. `PLAYBOOK.md` is generated from
it and byte-compared in a test.

## The twelve

| Repo | Lane | Re-verify window |
|---|---|---|
| `modelcontextprotocol/inspector` | `issue` | 45 days |
| `modelcontextprotocol/typescript-sdk` | `pr` | 45 days |
| `modelcontextprotocol/python-sdk` | `pr` | 45 days ⚠️ CONTRIBUTING changed 2026-08-15 |
| `modelcontextprotocol/servers` | `pr` | 45 days |
| `PrefectHQ/fastmcp` | `both` | 45 days |
| `vercel/ai` | `issue` | **30 days** |
| `mastra-ai/mastra` | `pr` | 45 days |
| `continuedev/continue` | `pr` | 45 days |
| `browserbase/stagehand` | `pr` | 45 days |
| `pydantic/pydantic-ai` | `both` | 45 days |
| `block/goose` | `issue` | 45 days |
| `NirDiamant/agents-towards-production` | `pr` | **60 days** |

⚠️ **All twelve were verified on 2026-08-14.** The shortest window, `vercel/ai` at 30 days,
expires **2026-09-13**. Re-verifying is a human re-reading a CONTRIBUTING file; the tool can
only flag that the date has passed.

## The three exclusions, with dated reasons

Exclusions are recorded in the same file rather than silently dropped, and each states that
it is *a statement about our scope, not about the repository*.

| Repo | Why excluded |
|---|---|
| `mlabonne/llm-course` | A curriculum repository with no CONTRIBUTING.md, where the only contribution shape available is adding a link. This project does not make link-addition contributions. |
| `microsoft/autogen` | Outside scope at the time of verification |
| `punkpeye/awesome-mcp-servers` | An awesome-list; the contribution shape is a listing addition |

## The policy quotes that drive the lanes

**`modelcontextprotocol/inspector`** — verified verbatim against the live CONTRIBUTING on
2026-08-15:

> We accept issues, not pull requests. Design and implementation are done by the
> maintainers. If you've already built a fix or feature locally, share the prompt you used
> to produce it — not the source code.

It applies to everyone outside the maintainer team, *"including organization members who
happen to have write access."* Every issue must carry a version label, `v1` or `v2`; target
`v2` when in doubt. At verification it had **54** open unassigned issues and **zero**
`good first issue` — which is exactly why the scanner must not depend on labels.

⚠️ The repo's `CLAUDE.md` records that an earlier paraphrase — *"Pull requests against this
repository are opened by the repo maintainers only"* — is **not** in inspector's document
and must not be quoted.

**`vercel/ai`** — *"the most helpful contribution is often a high-quality issue rather than a
complete pull request"*, and issue authors get **co-authorship credit** on the resulting fix
PR. PRs still welcome for docs, examples, failing tests and provider implementations.

**`PrefectHQ/fastmcp`** — *"the best contribution is a great issue."* Never post claiming
comments; they are ignored and are the most common noise. `prs welcome` skips the assignment
gate; everything else is assignment-gated and the issue's author has first claim.

**`modelcontextprotocol/typescript-sdk`** — the real merged-PR lane. Straightforward bug
fixes with tests skip issue-first. `help wanted` means *"maintainers probably won't get to
this"*; `ready for work` is reserved for maintainers and must never be targeted.

**`mastra-ai/mastra`** — PRs must link an issue (`Fixes #123`). A PR against an issue still
labelled `status: needs triage` or `status: needs approval` is auto-closed.

## Drift detection

Each scan compares the SHA of every repo's CONTRIBUTING against the previous run's, stored in
`runs/state.json`. On **2026-08-15** it reported that `modelcontextprotocol/python-sdk` had
changed since the previous day's run, and the queue printed a re-read warning above its
footer. The scanner does not interpret the change; it says the ground moved and names the
repo.

A repo that changes its **practice** without changing the **file** is not detected.

## Related

[[(Note) What ossq Is]] · [[(Note) The Scoring Model]] · [[(Note) Data Models]] ·
[[(Note) Repo Documentation Map]]
