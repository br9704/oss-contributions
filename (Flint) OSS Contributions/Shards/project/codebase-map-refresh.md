---
id: 33bde03d-7ba8-4756-aef0-4d6dd6891da6
title: "codebase-map-refresh"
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

# codebase-map-refresh

**Re-scan the repo and bring [[(Note) Source Tree]], [[(Report) Folder Audit]] and
[[(Index) Complete File Inventory]] back in line with what is actually on disk.** Run it
after any sprint, or when a note and the code disagree.

## Safety first

```bash
find "/Users/brunojaamaa/Desktop/oss-contributions" -type f -flags +dataless
```

Must return nothing. It returned **0** at build time. Never open a file on that list.

**Read-only git only.** `log`, `show`, `status`, `branch`, `diff`.

## The scan

```bash
cd "/Users/brunojaamaa/Desktop/oss-contributions"

# every file except the four excluded directories
find . -type f \
  -not -path "./node_modules/*" -not -path "./.git/*" \
  -not -path "./.cache/*" -not -path "./dist/*" \
  -not -path "./(Flint) OSS Contributions/*" | sort

# line counts
wc -l src/*.ts src/*/*.ts test/*.ts scripts/*.ts segment/*

# directory sizes
du -sh .cache dist docs drafts node_modules runs scripts segment src templates test .git

# no deferred work hiding in comments
grep -rn "TODO\|FIXME\|XXX\|HACK" src test scripts segment
```

## What to update

| Finding | Update |
|---|---|
| A new or removed `src/` file | [[(Note) Source Tree]] table, and the module map in [[(Note) System Architecture]] |
| A new directory | [[(Report) Folder Audit]] with a purpose, a count and a category |
| Any file count or size change | [[(Index) Complete File Inventory]] and the key-numbers table in [[(Report) Project Summary]] |
| A new test file | [[(Note) Test Suite]] and the test count everywhere it appears |
| A TODO appearing in code | [[(Index) 80 Testing & Quality]] — the "no TODOs" claim stops being true |

## Do not

- **Do not run `ossq scan`** to refresh anything. It writes files and hits live GitHub.
- **Do not open** `drafts/`, `ENGINEERPROMPT.md`, `DOCS-ENGINEERPROMPT.md`,
  `TODO-BRUNO.md`, `.mcp.json`, `opencode.json`, `.cursor/mcp.json` or `.vscode/mcp.json`.
- **Do not copy** anything from `runs/` or `.cache/` into the vault. They are 7.4 MB and
  37 MB.

## Then

`flint sync`, log a `note-update` op, and run [[vault-audit]].

## Related

[[(Note) Source Tree]] · [[(Report) Folder Audit]] · [[(Index) Complete File Inventory]] ·
[[vault-audit]]
