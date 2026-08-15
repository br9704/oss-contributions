# PLAYBOOK.md — contribution rules per repo

> **Generated from `watchlist.json` by `ossq rules`. Do not edit by hand —
> edit the watchlist and regenerate, or the scanner and this page will disagree.

Rules differ sharply between these repos, and violating one is an instant close. Read the entry
for a repo **before** doing anything in it.

## The two lanes

Not every repo can merge an outsider's PR. Some have moved to a model where the contribution
*is* the issue and maintainers do the implementation. A queue that mixes the two produces
closed PRs, so every candidate is routed to a lane and carries its repo's rules.

| Lane | What lands | Repos |
|---|---|---|
| PR | a merged pull request | `modelcontextprotocol/typescript-sdk`, `modelcontextprotocol/python-sdk`, `modelcontextprotocol/servers`, `mastra-ai/mastra`, `continuedev/continue`, `browserbase/stagehand`, `NirDiamant/agents-towards-production` |
| Issue | an issue or prompt submission a maintainer ships | `modelcontextprotocol/inspector`, `vercel/ai`, `block/goose` |
| Both | depends on the issue's labels | `PrefectHQ/fastmcp`, `pydantic/pydantic-ai` |

## Tier 1 — MCP-ecosystem identity

### `modelcontextprotocol/inspector`

**Issues only. Maintainers open every PR. If you fixed it locally, send the prompt — not the diff.**

| | |
|---|---|
| Lane | Issue lane |
| PR policy | maintainers-only — outsiders do not open PRs here |
| Claiming comments | not applicable — there is no outsider PR lane |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | ts · react · mcp |
| Version label required | `v1` or `v2` |
| Personal use | Bruno runs this — his own bug reports here are first-hand |

> We accept issues, not pull requests. Design and implementation are done by the maintainers. If you've already built a fix or feature locally, share the prompt you used to produce it — not the source code.

**Gets closed on sight:**

- an unsolicited pull request from a non-maintainer
- a blank issue — the chooser is enforced, only Bug report and Feature request exist

**Labels:**

| Label | Means | |
|---|---|---|
| `v2` | targets v2/main, where all current work happens | ✅ target |
| `v1` | legacy; security fixes only | ⛔ avoid |
| `waiting on submitter` | blocked on the reporter, not on us | ⛔ avoid |
| `waiting on spec` | blocked upstream on the MCP spec | ⛔ avoid |
| `waiting on sdk` | blocked upstream on an SDK release | ⛔ avoid |

**Notes:**

- The policy applies even to org members with write access — it is about the workflow, not permissions.
- The prompt-submission path is a real contribution: exact prompt text, before/after behaviour, how it was verified. Maintainers reproduce it through their own pipeline.
- Every PR they open starts with `Closes #<ISSUE_NUMBER>`, so a well-formed issue is what actually moves the board.
- The door in is the MCP Contributor Discord, channel #inspector-dev, plus the community calls at meet.modelcontextprotocol.io — that is the documented path toward maintainership.
- v2 is the default target; nothing targets `main` directly.
- Had 54 open unassigned issues and zero `good first issue` at the time of verification — label filtering finds nothing here, which is why the scanner must not depend on labels.

*Source: [CONTRIBUTING.md](https://github.com/modelcontextprotocol/inspector/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

### `modelcontextprotocol/typescript-sdk`

**The real merged-PR lane. Straightforward bug fixes with tests skip the issue-first step.**

| | |
|---|---|
| Lane | PR lane |
| PR policy | issue-first — a linked issue must exist |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | ts · mcp |
| Gate can be skipped when | a few lines of code with tests demonstrating the fix |
| Personal use | Bruno runs this — his own bug reports here are first-hand |

> Straightforward bug fixes (a few lines of code with tests demonstrating the fix) can skip this step.

**Gets closed on sight:**

- a PR for an undiscussed feature
- a low-effort or obviously AI-generated issue

**Labels:**

| Label | Means | |
|---|---|---|
| `help wanted` | experienced contributors; maintainers probably won't get to this | ✅ target |
| `good first issue` | can be tackled without deep codebase knowledge | ✅ target |
| `ready for work` | triaged and reserved for a maintainer to pick up | ⛔ avoid |

**Notes:**

- Significant = new public APIs, architectural changes, cross-module changes, or anything needing a spec change (which needs a SEP first).
- `help wanted` is the highest-value label here — it explicitly means the maintainers are not going to do it.
- Issues that include upfront debugging move faster; the team is small and says so.

*Source: [CONTRIBUTING.md](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

### `modelcontextprotocol/python-sdk`

**Every PR needs a linked issue, and undisclosed AI assistance gets you banned from the org.**

| | |
|---|---|
| Lane | PR lane |
| PR policy | issue-first — a linked issue must exist |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | **required** — undisclosed AI assistance gets the contribution closed |
| Stack | python · mcp |
| Gate can be skipped when | trivial only — typo, docs tweak, broken link |

> Undisclosed AI contributions get closed. Repeat offenders get banned from the modelcontextprotocol org.

**Gets closed on sight:**

- a PR without a linked issue
- a PR on an issue with no maintainer buy-in
- undisclosed AI assistance
- anything produced by an autonomous agent with no human review

**Labels:**

| Label | Means | |
|---|---|---|
| `ready for work` | the signal that an issue has buy-in and can be started | ✅ target |

**Notes:**

- Disclosure is one line in the PR or issue description — but it is mandatory, and this is the strictest rule on the watchlist.
- "Own it": you must be able to explain the change in your own words when a maintainer asks.
- Explicitly calls out agents auto-filing PRs against open issues and tells them to stop — which is exactly what this engine is built not to do.
- Wait for maintainer feedback or a `ready for work` label before starting; having an issue does not guarantee acceptance.

*Source: [CONTRIBUTING.md](https://github.com/modelcontextprotocol/python-sdk/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

### `modelcontextprotocol/servers`

**Standard GitHub flow. Bug fixes and PRs that demonstrate underused protocol features are explicitly wanted.**

| | |
|---|---|
| Lane | PR lane |
| PR policy | open — a PR can go straight up |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | ts · python · mcp |
| Personal use | Bruno runs this — his own bug reports here are first-hand |

> We encourage contributions that help reference servers better illustrate underutilized aspects of the MCP protocol beyond just Tools, such as Resources, Prompts, or Roots.

**Gets closed on sight:**

- a new third-party server implementation — those go to the MCP Server Registry
- a README listing addition — the list was retired

**Notes:**

- The highest-signal contribution here is adding Resources / Prompts / Roots support to an existing reference server — their own worked example is Roots for filesystem-server.
- TypeScript tests use vitest, by explicit instruction.
- Selective about other new features; these are reference servers, not products.
- Documentation: ergonomic improvements preferred over documenting pain points; vendor-neutral only.

*Source: [CONTRIBUTING.md](https://github.com/modelcontextprotocol/servers/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

### `PrefectHQ/fastmcp`

**A great issue is the contribution. Never comment to claim work — `prs welcome` is the only open PR door.**

| | |
|---|---|
| Lane | Both lanes |
| PR policy | assignment-gated — a maintainer must assign you before you write code |
| Claiming comments | **never** comment to claim an issue — it is ignored and counts as noise |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | python · mcp |
| Gate can be skipped when | documentation — typo fixes, clarifications and example improvements are always welcome as PRs |

> Don't post drive-by comments claiming an issue — "can I work on this?", "please assign me", "I'll take this." They don't affect who gets assigned, they're the most common form of noise we get, and automated versions are ignored.

**Gets closed on sight:**

- a PR on an assignment-gated issue you were not assigned to
- generic LLM output that ignores the repo's conventions

**Labels:**

| Label | Means | |
|---|---|---|
| `prs welcome` | the reporter isn't implementing it; a PR from anyone is accepted without assignment | 🔓 skips the gate |

**Notes:**

- Whoever opens an issue has first claim on implementing it.
- Reference the issue with `Fixes #123` even on `prs welcome` — that is how their check finds it.
- Enhancements need a design proposal in the issue before code: show how the change fits the framework, not just how it solves your case.
- Assignment is a two-way commitment — you must be able to explain any part of your diff or they unassign you.
- "A good AI-assisted contribution is indistinguishable from a good human one. A bad one is obvious."

*Source: [CONTRIBUTING.md](https://github.com/PrefectHQ/fastmcp/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

## Tier 2 — stack fit

### `vercel/ai`

**A high-quality issue beats a PR here — and they credit the issue author with co-authorship on the fix.**

| | |
|---|---|
| Lane | Issue lane |
| PR policy | open — a PR can go straight up |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | ts · react |
| Gate can be skipped when | docs, examples, typos, a failing test that captures a bug, or a community provider implementation |
| Credit | issue authors get co-authorship on the resulting fix |
| Personal use | Bruno runs this — his own bug reports here are first-hand |

> Because of this, the most helpful contribution is often a high-quality issue rather than a complete pull request… When an issue leads to a bug fix pull request, we will credit the issue author with co-authorship where appropriate.

**Labels:**

| Label | Means | |
|---|---|---|
| `good first issue` | scoped for newcomers | ✅ target |
| `help wanted` | maintainers want outside help | ✅ target |
| `feedback` | the channel for process complaints, not for bugs | ⛔ avoid |

**Notes:**

- Maintenance is explicitly becoming automated — routine triage, reproduction and bug-fix PRs are increasingly done by maintainers and automated workflows.
- The named-welcome PR categories are narrow and worth memorising: docs/examples/typos, a failing test or reproduction, a small clarifying change, community examples/integrations/provider implementations.
- Perfect stack fit, and provider adapters need fixes constantly.
- A minimal repo, StackBlitz, failing test or small runnable example is the fastest path to a fix.

*Source: [CONTRIBUTING.md](https://github.com/vercel/ai/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 30 days*

### `mastra-ai/mastra`

**PRs welcome, but they must link an issue — and the issue must be past triage.**

| | |
|---|---|
| Lane | PR lane |
| PR policy | issue-first — a linked issue must exist |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | ts |

> A Pull Request can only be opened for feature requests when there is no "status: needs triage" or "status: needs approval" label. If an Issue still has those labels, the PR will automatically be closed.

**Gets closed on sight:**

- a PR with no linked issue
- a PR against an issue still labelled `status: needs triage` or `status: needs approval`

**Labels:**

| Label | Means | |
|---|---|---|
| `good first issue` | scoped for newcomers | ✅ target |
| `status: needs triage` | not yet approved; a PR against it is auto-closed | ⛔ avoid |
| `status: needs approval` | not yet approved; a PR against it is auto-closed | ⛔ avoid |

**Notes:**

- CodeRabbit comments automatically on every PR and all its comments must be addressed — or answered with reasoning — before a maintainer reviews.
- Bug reports need a minimal reproduction.
- Read DEVELOPMENT.md for the environment before starting.

*Source: [CONTRIBUTING.md](https://github.com/mastra-ai/mastra/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

### `continuedev/continue`

**Open PR lane with a good-first-issue culture — but a CLA comment is required on every PR.**

| | |
|---|---|
| Lane | PR lane |
| PR policy | open — a PR can go straight up |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | ts · react |
| CLA | required before a PR can merge |

**Labels:**

| Label | Means | |
|---|---|---|
| `good-first-issue` | their label is hyphenated, unlike everyone else's | ✅ target |

**Notes:**

- The label is `good-first-issue` with hyphens — a query written for `good first issue` silently returns nothing here.
- CLA is accepted by pasting a comment on your own PR (`recheck` if already signed).
- There is a public project board of contribution ideas at github.com/orgs/continuedev/projects/2.
- Adding an LLM provider or model is a documented, well-scoped contribution path.

*Source: [CONTRIBUTING.md](https://github.com/continuedev/continue/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

### `browserbase/stagehand`

**Bug fixes and small improvements are the documented way in; anything larger goes to Discord first.**

| | |
|---|---|
| Lane | PR lane |
| PR policy | open — a PR can go straight up |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | ts |

> Bug fixes and small improvements are the best way to get started. For anything larger, raise it in Discord first.

**Notes:**

- Priorities, in their stated order: reliability, extensibility, speed, cost. Frame a change against that order.
- Monorepo: packages/protocol is the JSON-RPC contract and the source of truth; the TS, Python and Go SDKs all derive from it, so a protocol change ripples across every package.
- MIT licensed.

*Source: [CONTRIBUTING.md](https://github.com/browserbase/stagehand/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

### `pydantic/pydantic-ai`

**Trivial fixes: just open a PR. Everything else needs a maintainer to agree and assign you first.**

| | |
|---|---|
| Lane | Both lanes |
| PR policy | assignment-gated — a maintainer must assign you before you write code |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | python |
| Gate can be skipped when | typos, broken links, small doc improvements, obvious one-line fixes |

> Have a fix or code to share? Make sure a maintainer has agreed to the approach on the issue and assigned you. Then open a PR.

**Gets closed on sight:**

- a non-trivial PR with no maintainer agreement on the issue

**Notes:**

- They call an assigned implementer a "champion" — comment explaining why you need it and what context you bring, not "can I take this".
- Most new agent behaviours belong in pydantic-ai-harness, not core. Core is the agent loop, model providers, and model-specific capabilities.
- For well-scoped bugs they may generate the fix internally — the valuable contribution is a clear report plus validating the fix.
- A Logfire trace link in a bug report speeds up debugging dramatically, by their own statement.

*Source: [CONTRIBUTING.md](https://github.com/pydantic/pydantic-ai/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

### `block/goose`

**A project board drives everything; only issues in `Ready` are implementable — and you must write the issue yourself.**

| | |
|---|---|
| Lane | Issue lane |
| PR policy | issue-first — a linked issue must exist |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | rust · python |

> Please write the issue yourself. Your agent can do the research and help you explore, but you should understand the issue.

**Notes:**

- Board states: Inbox → Needs info → Accepted/design → Ready → In progress → Verification → Done. Only `Ready` means implementation can begin.
- The issue is the record of the contribution from first report through verification — reporting, reproducing and verifying all count as contributions.
- Suggest a solution direction, but not a detailed solution and especially not code.
- Decisions that affect an implementation must be captured in the issue, not left in Discord.

*Source: [CONTRIBUTING.md](https://github.com/block/goose/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 45 days*

## Tier 3 — tutorial repos

### `NirDiamant/agents-towards-production`

**Wants tools/infrastructure tutorials — monitoring, deployment, security, MCP. A production-MCP tutorial is on-brief.**

| | |
|---|---|
| Lane | PR lane |
| PR policy | open — a PR can go straight up |
| Claiming comments | commenting to request assignment is the documented path |
| AI disclosure | not required by the project (disclose anyway if asked) |
| Stack | python · mcp |

**Gets closed on sight:**

- promotional content
- verbose fluff
- a tutorial missing any required file

**Notes:**

- Required per tutorial: `tutorials/your-name/` with README.md, a working app.py, a notebook or tutorial.md, a pinned requirements.txt, and assets/.
- External links must carry UTM tags (utm_source=agents-towards-production&utm_medium=github&utm_campaign=tutorial).
- Signup instructions, if any, go at the very beginning with screenshots.
- The repo licence is NOASSERTION / non-commercial — content written for it becomes theirs under that licence. Weigh that before writing anything substantial.
- Lower signal than Tier 1: a tutorial is a contribution to a collection, not to a codebase people run.

*Source: [CONTRIBUTING.md](https://github.com/NirDiamant/agents-towards-production/blob/main/CONTRIBUTING.md) · verified 2026-08-14 · re-verify after 60 days*

## Deliberately excluded

Kept here so the reasoning isn't lost and nobody re-adds them.

- **`mlabonne/llm-course`** — Outside scope: a curriculum repository with no CONTRIBUTING.md, where the contribution shape available is adding a link. This project does not make link-addition contributions, so there is no fit here — which is a statement about our scope, not about the repository. *(verified 2026-08-14)*
- **`microsoft/autogen`** — Outside scope at the time of reading: no commits within the freshness window this project requires, so a contribution would have no active review path. Worth re-checking before any future scan rather than treating as permanent. *(verified 2026-08-14)*
- **`punkpeye/awesome-mcp-servers`** — Outside scope: a link-list repository, where the only contribution shape is adding an entry. Adding one's own projects to awesome lists is on this project's own do-not-do list, so there is nothing here it would act on. *(verified 2026-08-14)*

---

*12 repos · 3 exclusions · regenerate with `ossq rules --write`*
