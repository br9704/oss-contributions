# CHECKLIST.md — one contribution, start to finish

The queue in `CANDIDATES.md` ends where this begins. Everything below is yours; the scanner has no
part in any of it and cannot take one.

**Target: 1–2 landed contributions a month.** Volume is the spam signal. One merged PR into
`modelcontextprotocol/*` or `vercel/ai` is worth more than fifty typo fixes, and is a permanent CV
line.

---

## 0. Pick one

From `CANDIDATES.md`. One. Not three in parallel.

Prefer, in order: something you hit yourself while using the tool · a repo where you can actually
merge · an issue with a reproduction already described.

## 1. Read the repo's CONTRIBUTING in full

Not `PLAYBOOK.md` — the real file. The playbook is a dated reading of it and tells you what to look
for; the file is the authority, and these change. If it has changed materially, update
`watchlist.json` and regenerate (`ossq rules --write`) before going further, so the next scan is
right too.

**What differs between them and will get you closed:** issue-first · assignment required before code
· claiming comments forbidden · AI disclosure mandatory · CLA · a version label · PRs not accepted
at all.

## 2. Do what that repo's rules say, in their order

| The repo says | You do |
|---|---|
| PRs open | Skip to step 3. |
| Issue-first | Find or open the issue. Wait for the response. |
| Assignment-gated | Comment with your understanding and proposed approach, ask to be assigned, **wait**. |
| Claiming comments forbidden (`fastmcp`) | Post nothing. Either the issue carries a gate-skipping label and you may open a PR, or you leave it. |
| Maintainers-only (`inspector`) | Write the issue, or the prompt submission. No diff, ever. |

**Never post "can I work on this?"** It is ignored, it is the most common noise maintainers get, and
an automated-looking version of it is worse than silence.

## 3. Reproduce it

Locally. Actually run it.

**If you cannot reproduce it, drop it and take the next candidate.** This is the curl rule — Stenberg
killed a bug bounty over exactly this: *"never report a bug… unless you actually understand it – and
can reproduce it."* Everything downstream of an unreproduced bug is guesswork wearing a diff.

## 4. Failing test first

Write the test that fails for the reason the issue describes. Watch it fail. Then fix it.

A PR whose first commit is a failing test is the single clearest signal of competence available to
you, and it makes the review trivial for the maintainer.

## 5. Match the project

Full test suite. Linter. Formatter. Read the surrounding code and write like it — naming, comment
density, file layout. A patch that reads like it belongs is a patch that merges.

`modelcontextprotocol/servers` uses vitest for TypeScript, by instruction. `mastra` runs CodeRabbit
on every PR and expects its comments addressed or answered with reasoning.

## 6. Write it in your own voice

`templates/pr-description.md`, and `templates/VOICE.md` for what gets closed on sight. Disclose AI
assistance where the project requires it.

## 7. Respond to review

Promptly, and without defensiveness. **The review conversation is more of the professional signal
than the code** — it is where a maintainer decides whether you are someone to work with again.

If you cannot explain a line of your own diff, you have not finished step 4. fastmcp will unassign
you for exactly that, and they are right to.

## 8. Record it

Append to `contributed.md`: the link, the lane, the date, and what happened. That file is the CV
artifact — it is the thing "I contribute to the MCP ecosystem" eventually points at.

---

## What counts as landed

The brief's original metric was merged PRs. Two of the five Tier-1 repos will never merge an
outside PR, so the metric is **landed contributions**:

- a merged PR, **or**
- an issue a maintainer shipped a fix for — with co-authorship where the project gives it
  (`vercel/ai` does, explicitly), **or**
- a prompt submission the maintainers reproduced and shipped (`inspector`)

All three are permanent and linkable. None of them are typo fixes, badge additions, dependency
bumps, mass "refactor for readability" PRs, or adding your own projects to awesome lists — those
read as star-farming and cost more reputation than they build.

## The highest-value move that is not a contribution at all

Say hello in `#inspector-dev` on the MCP Contributor Discord. Their CONTRIBUTING calls the
issues-only policy *"not a closed door"* and names that channel plus the community calls as the path
to scoped, supervised work — *"which is also the path toward becoming a maintainer."*

"I maintain X" beats "I contributed to X", and it starts with a conversation, not a patch.
