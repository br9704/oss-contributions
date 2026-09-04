---
id: 635a295d-fdd0-4949-a524-56736ef6ecbe
title: "Repo Documentation Map"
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

# Repo Documentation Map

**Nineteen markdown files in the repo, and they do not all agree.** This is the map of which
one to open and which ones to distrust.

## The order of trust the repo declares

`masterplan.md` (sequencing) → `CLAUDE.md` (rules) → `ENGINEERPROMPT.md` (the brief). And
above all three, the code.

## Every documentation file

| File | Lines | Tracked | What it is |
|---|---|---|---|
| `masterplan.md` | **790** | ✅ | The single source of truth for sequencing. 12 sprints, each with acceptance gates, as-shipped deltas and deferrals. Six amendments (A1–A6) record the research findings that changed the brief. |
| `PLAYBOOK.md` | **416** | ✅ | 🤖 **Generated** from `watchlist.json`, byte-compared in a test. Never hand-edit. |
| `README.md` | **348** | ✅ | Public-facing. Every headline number links to a committed receipt. |
| `CLAUDE.md` | **215** | ✅ | The agent contract: locked decisions, the lane model, design language, engineering invariants, architecture index, current state. |
| `CHECKLIST.md` | **106** | ✅ | The human's pre-contribution checklist. |
| `CANDIDATES.md` | — | ✅ | 🤖 **Generated** by `ossq scan`. ⚠️ currently dirty. |
| `AGENTS.md` | 33 | ✅ | The agent contract stub for non-Claude agents. |
| `GEMINI.md` | 33 | ✅ | **Byte-identical to `AGENTS.md`.** Same content, different filename. |
| `docs/evidence/README.md` | — | ✅ | Explains the six receipts. |
| `templates/VOICE.md` | — | ✅ | The voice rules for contribution prose. |
| `templates/issue-bug.md` | — | ✅ | Bug report template, tested against the watchlist. |
| `templates/issue-prompt-submission.md` | — | ✅ | The inspector-style "share the prompt, not the diff" template. |
| `templates/pr-description.md` | — | ✅ | PR body template, tested against the watchlist. |
| `ENGINEERPROMPT.md` | — | 🔒 no | The original brief. Gitignored as *"personal career brief, not project documentation."* **Not opened by this audit.** |
| `DOCS-ENGINEERPROMPT.md` | — | 🔒 no | The Sprint D brief. Same category. **Not opened.** |
| `TODO-BRUNO.md` | — | 🔒 no | Personal task list. Gitignored as carrying *"career framing, private project paths and cross-project references that must not go public."* **Not opened.** |
| `drafts/inspector-dev-intro.md` | — | 🔒 no | The `#inspector-dev` introduction. **Not opened.** |
| `drafts/aethereum-contract-negotiation.md` | — | 🔒 no | Names unpublished products and private paths. **Not opened.** |
| `drafts/mcp-sdk-2619/PR.md` | — | 🔒 no | The staged PR body. Carries a home-directory path. **Not opened.** |

## ⚠️ The four documents that are currently wrong

Because the repo moved fast on day two, several documentation claims were overtaken and not
corrected. The code and the remote are right in every case.

| Claim | Where | Reality |
|---|---|---|
| *"Private repo. Publish decision deferred to Sprint 10."* | `CLAUDE.md` locked decisions | The repo is **public** and `PROJECT.json` says `"published"`. |
| *"Node ≥ 20"* | `CLAUDE.md` and `masterplan.md` | The floor is **22.18** in `package.json` and CI. |
| *"Install the launchd job `[⏭]` blocked"* | `masterplan.md` Sprint 10 | It is **installed and firing**, last exit 0. |
| *"`HANDOFF.md` holds the staged version"* | `masterplan.md`, four times | **`HANDOFF.md` does not exist** and was never tracked. |

Also: `README.md` and `PROJECT.json` both lead with **594** candidates considered, and the
current `CANDIDATES.md` says **573**. The committed evidence in `docs/evidence/` is a
correctly-labelled snapshot, so this is cosmetic rather than false.

All five are in [[(Report) Gaps & Questions]].

## Related

[[(Note) The Watchlist]] · [[(Note) Locked Decisions]] · [[(Report) Gaps & Questions]] ·
[[(Note) Source Tree]]
