---
id: 33329c9b-4165-48c6-a52f-c55949ffb397
title: "vault-audit"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/(Flint) OSS Contributions"
---

# vault-audit

**Check this vault against itself: no broken links, no orphans, frontmatter that parses, and
every repo folder either documented or explicitly excluded.** Run it after any batch of note
edits.

## The four gates

| Gate | Passing means |
|---|---|
| **Broken wikilinks** | Every wikilink resolves to a note in this vault, except the allowlisted cross-vault link to the hub |
| **Orphans** | Every note is linked from at least one other note |
| **Frontmatter** | Every note's frontmatter parses as YAML and carries `id`, `title`, `type`, `project`, `tags`, `status`, `created`, `updated` |
| **Coverage** | Every top-level folder in the repo appears in [[(Report) Folder Audit]], either documented or listed as excluded with a reason |

## Run it

The verification script written for the initial build lives in the scratchpad rather than the
vault, because it is a tool and not a note. Rewrite it if it has been cleaned up. It must:

1. Walk every `.md` under the vault, skipping `.obsidian/`, `Shards/Flint/` and
   `Shards/Orbh/` — those are kernel shards, not project notes.
2. Parse the frontmatter block between the first two `---` lines and assert the eight
   required keys are present.
3. **Assert every tag list item is quoted.** An unquoted `#` starts a YAML comment and
   silently empties the whole tag list, so a note can lose every tag without erroring.
4. Collect every wikilink target, strip any alias suffix, and check a note file named
   `<target>.md` exists.
5. Allowlist the hub targets, currently `(Map) BRUNO HQ`.
6. Build the reverse index and report any note with no inbound link.

## The known allowlist

`(Map) BRUNO HQ` lives in the hub vault at
`/Users/brunojaamaa/Desktop/Main Vault/Main/Mesh/(Map) BRUNO HQ.md`. It is linked from
[[(Map) Master Map]], [[(Guide) BRUNO HQ]] and [[(Report) Project Summary]] on purpose, and
it resolves only when both vaults are open.

## The repo-side check

⚠️ This repo's working tree is **dirty by design** every Monday, because the weekly launchd
job rewrites `CANDIDATES.md` and appends to `runs/ledger.jsonl`. A `vault-audit` run should
report the dirty state and compare it against [[(Note) Uncommitted Work]] rather than
treating it as a fault. If the dirty set is anything **other** than those two files, that is
the finding.

## Then

Write the results into [[(Report) Build Log]] with the current note count and tree, and log
a `verify` op with the shared writer.

## Related

[[(Report) Build Log]] · [[(Report) Folder Audit]] · [[(Note) Uncommitted Work]]
