---
id: 9ff29d8a-d39f-489d-af3c-ecc3908af6b0
title: "Gaps & Questions"
type: "report"
project: "OSS Contributions"
tags:
  - "#report"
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

# Gaps & Questions

**Twelve open items.** Nine are documentation drift the repo can fix itself; three need
Bruno. Nothing here was guessed — every row names where it was looked for.

## Decisions for Bruno

| # | Question | Why it matters | Where looked |
|---|---|---|---|
| 1 | **What happens to the 2 dirty files and the unpushed commit?** | They exist in one copy on this machine. All three are safe to publish. Committing and pushing them is a one-command fix, but the remote is public, so it is Bruno's call and not an agent's. | `git status`, `git diff`, `git show 0d0963c` → [[(Note) Uncommitted Work]] |
| 2 | **Has the Aethereum bearer token actually been rotated?** | `PROJECT.json` still lists *"rotate the Aethereum bearer token"* as open and says to treat it as burned. The purge from git history is recorded as done; the rotation is not. | `PROJECT.json` `ownerGated`, repo `CLAUDE.md` "Current state" |
| 3 | **Should the weekly job commit its own output?** | Every Monday the job dirties `CANDIDATES.md` and `runs/ledger.jsonl`. Right now that is a permanent low-level dirty tree that a human has to clear by hand. Auto-committing would be convenient and would also mean an unattended process writing to a public repo, which sits awkwardly beside the project's own thesis. | `scripts/launchd/dev.jaamaa.ossq.plist`, `.gitignore` |

## Documentation drift — the repo contradicts itself

Repo wins over note, and in every one of these the **code and the remote are right**.

| # | Claim | Where | Reality |
|---|---|---|---|
| 4 | *"Private repo. Publish decision deferred to Sprint 10."* | repo `CLAUDE.md`, locked decisions | The repo is **public**. `PROJECT.json` reads `"status": "published"`, the README carries a public CI badge, and the case study is live. |
| 5 | *"Decide: does this repo ever go public? Decision deferred, and the safe default is already in force — `git init`, no remote, nothing published."* | `masterplan.md` Sprint 10 | There is a remote, it is public, and 23 of 24 commits are pushed. |
| 6 | *"Node ≥ 20"* | repo `CLAUDE.md` and `masterplan.md` | The real floor is **22.18**, set in `package.json` `engines` and in `.github/workflows/ci.yml`, because the segment and launchd job execute TypeScript directly. |
| 7 | *"Install the launchd job — attempted; blocked by the Claude Code permission classifier"* `[⏭]` | `masterplan.md` Sprint 10 | **Installed and firing.** `~/Library/LaunchAgents/dev.jaamaa.ossq.plist` exists and `launchctl list` reports last exit **0**. The README already says so. |
| 8 | *"`HANDOFF.md` holds the staged version of everything below"* — stated four times | `masterplan.md` Sprint 10 | **`HANDOFF.md` does not exist on disk and was never tracked in git.** Anyone executing Sprint 10 from the masterplan will look for it and find nothing. |
| 9 | **594** candidates considered | `README.md` headline, `PROJECT.json` `oneLiner` and `metrics` | The current `CANDIDATES.md` says **573**. `docs/evidence/` is a correctly-labelled 2026-08-15 snapshot, so this is stale rather than false, but the headline number no longer matches the live file. |

## Genuine unknowns

| # | Unknown | What was checked |
|---|---|---|
| 10 | **Is the ranking heuristic any good?** No queued candidate has become a merged PR or a maintainer-shipped fix, so there is no evidence a score of 125 predicts anything. The repo states this itself. Only outcome tracking can answer it, and outcome tracking is item 1 of the backlog. | `README.md` limitations, `PROJECT.json` `honest`, `masterplan.md` backlog |
| 11 | **Do the three "outside scope" exclusions still hold?** `microsoft/autogen`'s exclusion reason in `watchlist.json` reads only *"Outside scope at the time of verification"*, without saying what about the scope excluded it. The other two are fully reasoned. | `watchlist.json` `exclusions[]` |
| 12 | **Are the eleven un-audited private files relevant to the vault?** `ENGINEERPROMPT.md`, `DOCS-ENGINEERPROMPT.md`, `TODO-BRUNO.md`, the four `drafts/` files and the four agent-config files were **deliberately not opened**, per the brief's rule on secrets and personal briefs. If any carries project state this vault should know, a human has to surface it. | `.gitignore` comments, which describe each file's contents |

> [!todo] Missing — not found anywhere in the repo
> `HANDOFF.md`, referenced four times by `masterplan.md` as the staging document for every
> Sprint 10 action. Not on disk, not in `git ls-files`, not in any commit.

## Related

[[(Note) Uncommitted Work]] · [[(Note) Repo Documentation Map]] · [[(Note) Honest State]] ·
[[(Report) Build Log]]
