---
id: c33da1ac-3066-4bc5-956e-0d0bc60cef36
title: "30 Setup & Run"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions"
---

# 30 Setup & Run

**How to get it running, and every command it offers.**

| Note | What it answers |
|---|---|
| [[(Note) Install and Run]] | Prerequisites, npm scripts, dependencies, what not to run |
| [[(Note) Command Surface]] | The four commands, every flag, `doctor`'s eight checks |

## The 30-second version

```bash
npm install && npm run ossq -- doctor
```

Needs Node **≥ 22.18** and an authenticated `gh`. No `.env` file. ⚠️ Do not run
`ossq scan` casually — it writes files and hits live GitHub.

## Up

[[(Map) Master Map]] · [[(Report) Project Summary]]
