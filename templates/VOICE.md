# Voice

The rule underneath all of these: **AI-assisted work has to be indistinguishable from thoughtful
human work.** fastmcp says it outright — *"A good AI-assisted contribution is indistinguishable from
a good human one. A bad one is obvious."* The MCP TypeScript SDK closes "low-effort or obviously
AI-generated issues" on sight. This is not a style preference; it is the difference between a merged
contribution and a closed one.

## Write like this

- **Lead with the fact.** "`move_file` overwrites an existing file without warning." Not "I hope
  you're well! I've been exploring this excellent project and noticed something that might possibly
  be an issue."
- **Say what you ran.** Versions, commands, output. A maintainer should be able to paste your repro
  and see what you saw.
- **Short sentences. Concrete nouns.** The thing that broke, where, under what input.
- **Own the uncertainty.** "I haven't checked whether the Windows path hits the same branch" is
  worth more than false confidence, and it is what a maintainer will trust you for next time.
- **One issue per issue.** Two problems in one report get half-fixed and closed.

## Never write

| Tell | Why it gets closed |
|---|---|
| "I hope this helps!" / "Great project!" / "Thanks for your amazing work" | Filler. Maintainers read hundreds of these. |
| Restating the issue back at the maintainer before getting to the point | Reads as padding an LLM added to look thorough |
| "This is a critical issue that affects all users" | Unverifiable inflation. State scope you measured. |
| Bulleted "Summary / Impact / Proposed Solution / Conclusion" scaffolding on a three-line bug | Structure that exceeds the content is the loudest LLM tell |
| Em-dash-heavy, evenly-weighted parallel clauses throughout | The house style of generated prose |
| Emoji section headers | Not the convention in any repo on the watchlist |
| Proposing an API design when you were asked for a bug report | pydantic-ai and goose both say explicitly: describe the problem, not the solution |
| "Can I work on this?" / "Please assign me" / "I'll take this" | **fastmcp ignores these and calls them the most common noise they get.** Check `PLAYBOOK.md` for the repo before commenting at all. |

## Disclosure

Where a project requires it, disclose. One line, in your own words, in the PR or issue description.

- **`modelcontextprotocol/python-sdk` requires it.** *"Undisclosed AI contributions get closed.
  Repeat offenders get banned from the `modelcontextprotocol` org."* Their bar is not just
  disclosure — it is that a human understands the change and can answer questions about it without
  pasting from a chat window.
- Kernel/LLVM/Fedora-style projects want an `Assisted-by:` trailer.
- Everywhere else it is optional. Disclosing anyway costs nothing and is never the reason something
  gets closed.

Check `PLAYBOOK.md` — the `disclosure` field per repo is generated from their actual CONTRIBUTING.

A disclosure line that reads like a person:

> I used Claude to help narrow this down to the `resolvePath` branch; I reproduced it and wrote the
> test myself.

## The test before you post

Read it back and ask: *would I have written this sentence if I had found the bug at 11pm and wanted
it fixed?* If it sounds like a report written to impress someone, cut it until it doesn't.
