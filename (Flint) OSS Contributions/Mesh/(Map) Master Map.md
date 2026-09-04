---
id: 771e6590-0ae4-4e44-b208-7367e9dda027
title: "Master Map"
type: "map"
project: "OSS Contributions"
tags:
  - "#map"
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

# Master Map

**Every note in this vault, and the shortest route to the one you want.** 🟢 `ossq` is
active: the engine is finished, the weekly job fires every Monday, and ⚠️ **2 files and 1
commit are uncommitted in a single copy on this machine.**

```mermaid
flowchart TD
    MM["(Map) Master Map"] --> PS["(Report) Project Summary"]
    MM --> FI["(System) Flint Init"]
    MM --> HQ["(Guide) BRUNO HQ"]
    MM --> S00["00 Overview"]
    MM --> S10["10 Architecture"]
    MM --> S20["20 Codebase Map"]
    MM --> S30["30 Setup & Run"]
    MM --> S40["40 Data & Integrations"]
    MM --> S50["50 Decisions & ADRs"]
    MM --> S60["60 Roadmap, Tasks & Ideas"]
    MM --> S70["70 Ops, Deploy & Env"]
    MM --> S80["80 Testing & Quality"]
    MM --> S90["90 Reference"]
    MM --> AUD["(Report) Folder Audit"]
    MM --> INV["(Index) Complete File Inventory"]
    MM --> GAP["(Report) Gaps & Questions"]
    MM --> LOG["(Report) Build Log"]
    S00 --> W["What ossq Is"]
    S00 --> H["Honest State"]
    S00 --> U["⚠️ Uncommitted Work"]
    S00 --> G["Git History"]
    S10 --> SA["System Architecture"]
    S10 --> GD["The Guard"]
    S10 --> SC["The Scoring Model"]
    S20 --> ST["Source Tree"]
    S30 --> IR["Install and Run"]
    S30 --> CS["Command Surface"]
    S40 --> DM["Data Models"]
    S40 --> EX["External Services"]
    S50 --> LD["Locked Decisions"]
    S60 --> RD["Roadmap and Owner Gates"]
    S70 --> WJ["The Weekly Job"]
    S70 --> CP["CI and Publishing"]
    S80 --> TS["Test Suite"]
    S90 --> WL["The Watchlist"]
    S90 --> RDM["Repo Documentation Map"]

    style U stroke-width:3px
    style GD stroke-width:3px
```

## Start here if you want to

| I want to | Open |
|---|---|
| Understand the project in one page | [[(Report) Project Summary]] |
| Know what the tool actually does | [[(Note) What ossq Is]] |
| **Know what is uncommitted and whether it is safe** | [[(Note) Uncommitted Work]] |
| Know what is broken or unproven | [[(Note) Honest State]] · [[(Report) Gaps & Questions]] |
| Understand why it cannot write to GitHub | [[(Note) The Guard]] |
| Understand how a candidate gets its score | [[(Note) The Scoring Model]] |
| See the whole system at once | [[(Note) System Architecture]] |
| Run it right now | [[(Note) Install and Run]] |
| Know every command and flag | [[(Note) Command Surface]] |
| Find a file | [[(Note) Source Tree]] · [[(Index) Complete File Inventory]] |
| Know which repos are watched and why | [[(Note) The Watchlist]] |
| Know which repo docs are wrong | [[(Note) Repo Documentation Map]] |
| Understand the weekly job | [[(Note) The Weekly Job]] |
| Know what CI proves | [[(Note) CI and Publishing]] · [[(Note) Test Suite]] |
| Know what the data looks like | [[(Note) Data Models]] · [[(Note) External Services]] |
| Know why a decision was made | [[(Note) Locked Decisions]] |
| Know what is next, and whose it is | [[(Note) Roadmap and Owner Gates]] |
| See the history | [[(Note) Git History]] |
| Audit this vault itself | [[(Report) Folder Audit]] · [[(Report) Build Log]] |

## Outline

**Top level**
[[(Report) Project Summary]] · [[(System) Flint Init]] · [[(Guide) BRUNO HQ]] ·
[[(Report) Folder Audit]] · [[(Index) Complete File Inventory]] ·
[[(Report) Gaps & Questions]] · [[(Report) Build Log]]

**Sections**
[[(Index) 00 Overview]] · [[(Index) 10 Architecture]] · [[(Index) 20 Codebase Map]] ·
[[(Index) 30 Setup & Run]] · [[(Index) 40 Data & Integrations]] ·
[[(Index) 50 Decisions & ADRs]] · [[(Index) 60 Roadmap, Tasks & Ideas]] ·
[[(Index) 70 Ops, Deploy & Env]] · [[(Index) 80 Testing & Quality]] ·
[[(Index) 90 Reference]]

**Plumbing**
[[(Index) Sources]] · [[(Note) Media]] · [[(Note) Exports]] ·
[[codebase-map-refresh]] · [[changelog-from-git]] · [[onboarding-guide]] ·
[[vault-audit]] · [[adr-writer]]

## Up

[[(Map) BRUNO HQ]] · [[(Guide) BRUNO HQ]]
