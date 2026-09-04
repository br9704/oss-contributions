---
id: 7377943a-4fc8-4e6c-a244-fd478eaec883
title: "BRUNO HQ"
type: "guide"
project: "OSS Contributions"
tags:
  - "#guide"
  - "#project"
  - "#ld/living"
  - "#stack/node"
  - "#status/active"
  - "#cluster/personal"
status: active
created: "2026-08-17"
updated: "2026-08-19"
source_path: "/Users/brunojaamaa/Desktop/Main Vault/Main"
---

# BRUNO HQ

**This vault is a child. The hub is BRUNO HQ.**

| | |
|---|---|
| Hub vault | `/Users/brunojaamaa/Desktop/Main Vault/Main` |
| Front door | `/Users/brunojaamaa/Desktop/Main Vault/Main/Mesh/(Map) BRUNO HQ.md` → [[(Map) BRUNO HQ]] |
| This project's cluster | `personal` |
| Symlink | `Main Vault/Main/Workspace/Vaults/OSS Contributions` |

The hub indexes every project. It summarises; **the child vault and the repo beside it are
the truth.** To work on `ossq`, work here or in the repo, not from the hub.

## The logger

Every shard, hook, cron job and subagent appends to `OBSIDIANLOG.md` — one at the hub root,
one at this project's root — only via the single writer:

```bash
node "/Users/brunojaamaa/Desktop/Main Vault/Main/Shards/tools/obsidianlog.mjs" \
  --actor claude:main --op note-update --target "<file>" \
  --result "<what happened>" --trigger "<why>" \
  --project "/Users/brunojaamaa/Desktop/oss-contributions"
```

**Never append by hand.** The writer rejects unknown operations, which is what keeps the
hub's `(Dashboard) Operations Log` working.

## Frontmatter rules that break things silently

- **Tag list items must be quoted**: `- "#note"`. An unquoted `#` starts a YAML comment and
  empties the whole tag list with no error.
- `status:` is exactly one of `active | dormant | shipped | archived`.
- `health:` in a Project Summary is exactly `green`, `amber` or `red`. Nuance goes in
  `health_note:`.

Check with `node Shards/tools/lint-frontmatter.mjs --all` in the hub, `--fix` to repair.

## Back here

[[(Map) Master Map]] · [[(System) Flint Init]] · [[(Report) Project Summary]]
