# Prompt submission template

**For `modelcontextprotocol/inspector`**, and any repo that adopts the same model.

Their CONTRIBUTING is explicit:

> We accept issues, not pull requests. Design and implementation are done by the maintainers. If
> you've already built a fix or feature locally, share **the prompt you used** to produce it — not
> the source code.

This is not a consolation prize. Inspector v2 is developed through an AI-assisted, prompt-driven
workflow with a shared design system and a ≥90% per-file coverage gate; a diff written outside that
pipeline has to be reverse-engineered to fit it, and it is usually faster for them to re-derive the
change. A prompt they can run reproduces your work *inside* their standards. Every PR they open
starts with `Closes #<ISSUE_NUMBER>` — so the issue is what actually moves the board, and your name
is on it.

**Do not attach a diff. Do not open a PR.** The policy applies even to org members with write access.

---

**Title:** the fix, stated as the outcome.
`Integration suite exits non-zero on two unhandled rejections in the SSE teardown path`

---

## The behaviour before

What was broken, concretely. Include the failing output.

## The behaviour after

What it does now, with the fix applied locally.

## How I verified it

The commands you ran. Which tests you added or which existing ones now pass. What you watched to
confirm it — not "it works now".

## The prompt I used

The exact text, verbatim, in a code fence. Not a summary of it, not a cleaned-up version — the
thing you actually ran, so they can reproduce the work through their own pipeline.

```
<exact prompt text>
```

If it took several turns, include them in order. If a later turn corrected an earlier mistake, leave
that in — it tells them where the model went wrong on this code, which is genuinely useful to a team
whose whole workflow is prompt-driven.

## Environment

- Which client: **Web** / **TUI** / **CLI** (or "all" / "core")
- Version line: `v1` / `v2` — label the issue to match
- Node version, OS, and the MCP server you were inspecting

---

## If you want to go further than one issue

Their door is open and it is written down: say hello in **`#inspector-dev`** on the MCP Contributor
Discord, or turn up to a community call at meet.modelcontextprotocol.io. Their words: *"we'd rather
bring you into the workflow than turn you away"*, and *"that is also the path toward becoming a
maintainer."*

That is the highest-value move available in this repo, and it is a conversation, not a patch.
