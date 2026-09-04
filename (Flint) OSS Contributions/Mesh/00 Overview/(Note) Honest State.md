---
id: 74d2d0c7-5040-4b84-b68e-f343893e1dcb
title: "Honest State"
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

# Honest State

**Working, running, and unproven.** Every line of the engine is built, typechecked and
tested. The weekly job fires and exits 0. And the thing the project exists to produce —
a landed contribution — has not happened once.

## What actually works

| Surface | State |
|---|---|
| `ossq scan` | 🟢 works. Full 12-repo live scan, 58 seconds, 76 requests, zero 403s. |
| `ossq queue` | 🟢 works. Offline, reads `runs/queue.json`. |
| `ossq rules` | 🟢 works. Renders any repo's policy; `--write` regenerates `PLAYBOOK.md`. |
| `ossq doctor` | 🟢 works. Eight checks, all reporting `ok`. |
| Weekly launchd job | 🟢 **installed and firing.** `dev.jaamaa.ossq`, last exit **0**, ran 2026-08-17. |
| ccline statusline segment | 🟢 renders. ⚠️ Not wired into Claude Code settings — it conflicts with two statuslines already in use. |
| Tests | 🟢 **213** across 12 files, ~300 ms, zero network calls. |
| CI | 🟢 green. Five named steps including the guard invariant and the fail-soft check. |
| Public repo + case study | 🟢 live at `github.com/br9704/oss-contributions` and brunojaamaa.dev. |

## What is honestly broken or unproven

**The heuristic has never been validated against outcomes.** Zero queued candidates have
become merged PRs or maintainer-shipped fixes. There is no evidence that a score of 125
predicts anything. This is the project's own stated top backlog item and its own stated
ceiling.

**Maintainer responsiveness is not measured.** The design wanted median time-to-first-
maintainer-response. That needs the comments of every recent issue plus each commenter's
association — hundreds of requests per repo per week for a tiebreaker. The shipped
substitute is the fraction of open issues carrying at least one comment, which counts
non-maintainer noise, so a chatty community with absent maintainers scores higher than it
deserves. Weighted lowest of the eight, and refuses to score below a sample of five.

**Two of eight signals are near-constants, kept deliberately.** Lane fit awards full marks
to **91%** of the pool because ten of twelve repos have a PR lane. The label gate fires on
**9%**. Both are documented as such in `src/score/signals.ts` rather than removed, because
the two lanes print side by side and without lane fit those numbers would not be comparable.

**The zero-auth fallback is dead.** `src/github/atom.ts` is wired and unit-tested, and
GitHub returns **HTTP 406** for `issues.atom` on every repo tested, with any accept header
or none. `releases.atom` and `commits/main.atom` still return 200. The module is kept
because it costs nothing and would resume working, but a token is effectively required.
The unit tests passed throughout, because they parse a synthetic fixture — only the live
run found it.

**Policy drift detection is a SHA comparison.** A repo that rewrites its CONTRIBUTING gets
flagged. A repo that changes its practice without changing the file does not.

**Policy data is aging.** All 12 repos verified **2026-08-14**, windows of 30 to 60 days.
`modelcontextprotocol/python-sdk` already changed its CONTRIBUTING on 2026-08-15 and the
drift detector caught it. Its `verifiedAt` is now older than the document.

## What is genuinely not started

**Sprint 10, and every item in it belongs to a person.** Joining the MCP Contributor
Discord and posting in `#inspector-dev` (the introduction is drafted, kept out of the
published tree). Attending a community call at meet.modelcontextprotocol.io. Submitting the
first contribution. Rotating the burned Aethereum token. See
[[(Note) Roadmap and Owner Gates]].

**The first contribution is staged rather than done.**
[`typescript-sdk#2619`](https://github.com/modelcontextprotocol/typescript-sdk/issues/2619)
has been reproduced from source and fixed — 9 tests written failing first, then passing,
with that project's own client suite going from **785 to 794** passing and no regressions.
The patch sits at `drafts/mcp-sdk-2619/fix.patch`, gitignored. It has not been submitted,
and this tool cannot submit it. That is the design working rather than a gap in it.

## Repo state

⚠️ **2 dirty files, 1 unpushed commit, single copy on this machine.** Fully described in
[[(Note) Uncommitted Work]]. All safe to publish, none of it dangerous.

## Related

[[(Note) Uncommitted Work]] · [[(Note) Roadmap and Owner Gates]] · [[(Note) The Scoring Model]] ·
[[(Report) Gaps & Questions]]
