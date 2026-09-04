---
id: e042a491-14c5-4d34-a825-654a3c64869e
title: "changelog-from-git"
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

# changelog-from-git

**Turn new commits into an updated [[(Note) Git History]], and check whether the repo state
in [[(Report) Project Summary]] is still true.**

## Read-only commands only

```bash
cd "/Users/brunojaamaa/Desktop/oss-contributions"

git log --pretty='%h %ad %s' --date=short          # the whole log
git rev-list --count HEAD                           # commit count
git branch -vv                                      # branch, tracking, ahead/behind
git status --short                                  # the dirty set
git diff --stat                                     # what changed in it
git show --stat <sha>                               # any single commit
```

⚠️ **Never** `commit`, `push`, `stash`, `checkout`, `reset`, `clean` or `rebase`. This vault
documents the repo; it does not own it.

## The three things to check every time

**1. The dirty set.** It should be exactly `CANDIDATES.md` and `runs/ledger.jsonl`, both
rewritten by the Monday launchd job. Anything else is a real edit and needs recording.
Compare against [[(Note) Uncommitted Work]].

**2. The ahead count.** `git branch -vv` shows `[origin/main: ahead N]`. ⚠️ The remote is
**public**, so an unpushed commit is a deliberate state, not an oversight. Record N; do not
resolve it.

**3. Whether `last_commit` in [[(Report) Project Summary]] is stale.** The frontmatter key
carries date, SHA, subject and whether it is pushed. Update it in place.

## Writing the update

The commit messages in this repo state what a sprint **found** rather than what it added,
which makes them worth quoting rather than paraphrasing. Keep the table format in
[[(Note) Git History]]: SHA, message, and a ⚠️ marker on anything unpushed.

Group by day. The existing note groups day 1 (the engine, 14 commits) and day 2
(documentation and the public push, 10 commits).

## Then

`flint sync`, log a `note-update` op, and bump `updated:` on every note you touched.

## Related

[[(Note) Git History]] · [[(Note) Uncommitted Work]] · [[(Report) Project Summary]]
