# Bug report template

Read `VOICE.md` first. Delete every heading you have nothing real to put under — an empty
section is worse than a missing one.

Check `PLAYBOOK.md` for the repo before filing: several use required issue *forms* rather than free
text (`modelcontextprotocol/inspector` has blank issues disabled entirely), and one requires a
version label on every issue.

---

**Title:** the symptom, specific enough to search for.
`move_file overwrites an existing file instead of failing` — not `Bug in filesystem server`.

---

## What happens

One or two sentences. What you observed, not what you think causes it.

## Reproduction

```
# exact commands, exact versions
```

What you expected:
What actually happened:

## Environment

- Package + version:
- Node / Python version:
- OS:
- Which client / transport (if it matters):

## What I've checked

Only if you actually checked something. Narrowing it to a file or a branch is the single most useful
thing you can add, and it is what gets you taken seriously the next time. If you didn't, say nothing
here — do not pad it.

---

## Repo-specific fields

**`modelcontextprotocol/inspector`** — their bug form requires these up front, and every issue needs
a version label:
- Which client: **Web** / **TUI** / **CLI** (or "all" / "core" for shared logic)
- Which version line: `v1` or `v2` — **target v2 unless it is a v1 security fix**
- Which transport
- Label the issue `v2` (or `v1`)

**`vercel/ai`** — a minimal reproduction, StackBlitz link, or failing test is *the* thing that moves
a bug. They credit issue authors with co-authorship on the fix, so a good report here is a credited
contribution, not just a favour.

**`pydantic/pydantic-ai`** — include a Logfire trace link if you have one; they say it speeds up
debugging dramatically.

**`mastra-ai/mastra`** — a minimal reproduction is required.

**`block/goose`** — write it yourself. Their words: *"Your agent can do the research and help you
explore, but you should understand the issue."* Suggest a direction, not a detailed solution, and
never code.
