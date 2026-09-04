---
id: 3b707140-49fd-456d-8048-9d23276d91e1
title: "The Weekly Job"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/scripts/launchd"
---

# The Weekly Job

**`dev.jaamaa.ossq` is installed, firing, and exiting 0.** It is the only thing about this
project that runs without a human starting it, and it is the reason the working tree is
dirty right now.

| | |
|---|---|
| Label | `dev.jaamaa.ossq` |
| Installed at | `~/Library/LaunchAgents/dev.jaamaa.ossq.plist` |
| Source | `scripts/launchd/dev.jaamaa.ossq.plist`, installed by `scripts/launchd/install.sh` |
| Schedule | **Monday 09:00, Australia/Melbourne local** |
| Command | `<node> <repo>/src/cli.ts scan --quiet` |
| Log | `runs/launchd.log` (stdout and stderr both), currently **0 bytes** |
| Last run | **2026-08-17 09:13 local** = `2026-08-16T23:13:25.588Z` |
| Last exit | **0** |
| Priority | `ProcessType: Background`, `LowPriorityIO: true` |
| `RunAtLoad` | `false` |

## Why it needs no timezone field

`StartCalendarInterval` fires in **local** time, so the plist carries no timezone key and
follows daylight saving on its own.

## What happens if the laptop is asleep

launchd runs the job at the **next wake** rather than skipping the week. The queue header
always states the scan's real timestamp, and both `ossq queue` and the ccline segment go
grey past **eight days**, so a late or missed run is visible rather than silently stale.

## The PATH gotcha

launchd gives a minimal `PATH`. The plist therefore sets it explicitly to
`/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin` so that both `gh` and
`node` are findable. This is one of the repo's recorded carry-forward facts.

## What each run writes

⚠️ Every run makes the working tree dirty. That is by design, not a fault.

| Path | Tracked | Effect of a run |
|---|---|---|
| `CANDIDATES.md` | ✅ yes | Rewritten in full |
| `runs/ledger.jsonl` | ✅ yes | One line appended |
| `runs/queue.json` | no | Rewritten |
| `runs/state.json` | no | Rewritten |
| `runs/<iso>.json` | no | New ~700 KB artifact; newest **12** kept |
| `.cache/` | no | ETags refreshed; entries older than 30 days dropped |

The pruning is fail-soft, on the stated principle that *a scan that cannot tidy up is still
a good scan*. Before it existed, `runs/` had reached **6.1 MB** and `.cache/` **22 MB**.

## The installer

`scripts/launchd/install.sh` is idempotent and refuses a too-old Node. The masterplan
records the install as `[⏭] attempted; blocked by the Claude Code permission classifier`
and calls that *"the correct outcome: installing a persistent background job on Bruno's
machine is his call."* **That entry is now stale — Bruno installed it.** The repo's README
already says so; the masterplan does not.

## Related

[[(Note) Uncommitted Work]] · [[(Note) Command Surface]] · [[(Note) CI and Publishing]] ·
[[(Note) Roadmap and Owner Gates]]
