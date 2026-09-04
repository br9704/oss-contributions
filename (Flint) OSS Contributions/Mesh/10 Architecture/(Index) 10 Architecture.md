---
id: e5a1d36a-3969-47cc-844e-56f6ffd2344d
title: "10 Architecture"
type: "index"
project: "OSS Contributions"
tags:
  - "#index"
  - "#project"
  - "#ld/living"
  - "#stack/node"
  - "#status/active"
  - "#cluster/personal"
status: active
created: "2026-08-17"
updated: "2026-08-19"
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/src"
---

# 10 Architecture

**How the thing is built, and why it is built that way.**

| Note | What it answers |
|---|---|
| [[(Note) System Architecture]] | The mermaid diagram, the module map, the network layer |
| [[(Note) The Guard]] | The read-only choke point. The spine of the project. |
| [[(Note) The Scoring Model]] | Eight signals, the caps, and the two dead ones that were found by measuring |

## The shape in one line

`watchlist.json` → validated policy → guarded core REST with an ETag cache → normalise →
eight signals → cap 10 → `CANDIDATES.md` → a human.

## Up

[[(Map) Master Map]] · [[(Report) Project Summary]]
