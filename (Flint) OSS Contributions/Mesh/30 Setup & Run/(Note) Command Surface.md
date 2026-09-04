---
id: 1346a3ad-fac6-4c3f-a9cd-8cd42022e9e9
title: "Command Surface"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/src/cli.ts"
---

# Command Surface

**Four commands. One writes files, three do not.**

| Command | What it does | Touches network | Writes files |
|---|---|---|---|
| `ossq scan` | Read the watchlist, score, write the queue and the run artifact | ✅ yes, up to 77 requests | ✅ yes |
| `ossq queue` | Render the stored queue; `--json` emits it | no | no |
| `ossq rules` | The whole playbook; `--repo <owner/name>` for one; `--write` regenerates `PLAYBOOK.md` | no | only with `--write` |
| `ossq doctor` | Token, Node, policy freshness, queue, schedule, segment, cache | reads the `gh` keyring | no |

## Flags

| Flag | Applies to | Effect |
|---|---|---|
| `--json` | global, `queue` | Machine-readable. Implies no colour and no staging. |
| `--no-anim` | global | Print instantly. Automatic when not a TTY. |
| `--quiet` | `scan` | No staging, no notification. What the weekly job uses. |
| `--no-cache` | `scan` | Ignore the local ETag cache and re-fetch. |
| `--linked-pr-budget <n>` | `scan` | How many candidates get their linked-PR status resolved. Default **40**. |
| `--repo <owner/name>` | `rules` | One repo's policy instead of the whole playbook. |
| `--write` | `rules` | Regenerate `PLAYBOOK.md` from `watchlist.json`. |

All colour and all staging switch off when stdout is not a TTY, or under `NO_COLOR` or
`CI`. Piped output is plain and instant.

## `doctor`, the eight checks

```
  ok    gh token         present, read from the gh keyring at scan time
  ok    node             v24.12.0 — strips types without a flag
  ok    policies         12 repos, all within their re-verify window
  ok    queue            10 candidates, scanned 0h ago (7 PR lane, 3 issue lane)
  ok    CANDIDATES.md    present
  ok    weekly job       dev.jaamaa.ossq installed — Monday 09:00 local
  ok    ccline segment   ccline-cli resolvable — `segment/ccline.mjs` can render
  ok    cache            warm — conditional requests make a re-scan nearly free
```

`doctor` exits **0** on warnings and **1** only on failures. A fresh clone legitimately has
no queue and no scheduled job, and making that an error would train the exit code out of
meaning anything.

## The statusline segment

`segment/ccline.mjs` renders the queue as a [ccline](https://github.com/br9704/ccline)
segment: `oss 10` in green, grey once the queue is more than **eight days** old, silent when
there is no queue at all. It reads one local file and never touches the network in its
render path, asserted by the guard's call counter.

⚠️ **It is not wired into Claude Code settings.** That is an owner gate — it conflicts with
two statuslines already in use. See [[(Note) Roadmap and Owner Gates]].

## The inherited invariant it must satisfy

From `ccline`: the segment **never exits non-zero and never writes to stderr**. A broken
segment must not disturb a Claude Code session. CI asserts it by piping garbage in and
checking both. That check failed on its first run — see [[(Note) CI and Publishing]].

## Related

[[(Note) Install and Run]] · [[(Note) The Weekly Job]] · [[(Note) The Watchlist]] ·
[[(Note) CI and Publishing]]
