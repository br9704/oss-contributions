# PR description template

Read `VOICE.md` first, and check `PLAYBOOK.md` for the repo — several will auto-close this PR if a
precondition is missing (no linked issue, an issue still labelled needs-triage, no assignment, no
CLA comment).

---

**First line — get the linkage right, it is mechanical and repos check it:**

```
Fixes #1234
```

`modelcontextprotocol/inspector` uses `Closes #<N>` and maintainers write it themselves; you are not
opening a PR there at all. `jlowin/fastmcp` needs `Fixes #123` even on a `prs welcome` issue —
that is how their check finds the issue. `mastra-ai/mastra` closes PRs with no linked issue.

---

## What was broken

One or two sentences. The behaviour, not the code path.

## How I reproduced it

The commands. If you could not reproduce it, **you should not be opening this PR** — that is the
curl rule, and it is the whole difference between a contribution and noise.

## What I changed

The approach, briefly, and why this layer rather than another. If you fixed the instance rather than
the cause, say so — fastmcp calls this out specifically as the most common failure mode in
contributed patches, and being honest about it invites the right conversation instead of a rejection.

## How I verified it

- The failing test that now passes (added first, before the fix)
- Full suite: `<command>` — result
- Linter / formatter: `<command>` — result

## Anything I'm unsure about

Real uncertainty, if you have it. It is not weakness; it is the thing that makes the review
conversation productive, and **the review conversation is more of the professional signal than the
code.**

---

## Disclosure

If the repo requires it — `modelcontextprotocol/python-sdk` does, on pain of an org-wide ban for
repeat offenders — one line in your own words:

> I used Claude to help narrow this down; I reproduced the bug, wrote the test, and can explain
> every line of the change.

Only write that second clause if it is true. Their bar is that a human understands the change and
can answer questions about it without pasting from a chat window. If a maintainer asks why you did
something and you cannot answer, they will unassign you — fastmcp says so explicitly.

For kernel/LLVM/Fedora-style projects, use the trailer instead:

```
Assisted-by: Claude (Anthropic)
```

---

## Before you click create

- [ ] I reproduced the bug myself
- [ ] The failing test came first
- [ ] Full suite green, linter clean, style matches the surrounding code
- [ ] The issue link is on the first line, in the form this repo checks for
- [ ] `PLAYBOOK.md` says this repo actually accepts an outside PR for this issue
- [ ] No claiming comment was posted anywhere on the way here
- [ ] Disclosure line included where required
- [ ] Read the description back — does it sound like me, or like a model?
