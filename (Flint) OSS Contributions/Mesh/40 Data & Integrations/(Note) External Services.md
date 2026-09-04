---
id: 9d3960c6-fde0-428b-a074-a99352229bfb
title: "External Services"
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

# External Services

**One service, read-only, and no `.env` file.** The tool talks to GitHub and nothing else,
and the guard makes any other host throw.

## GitHub

| | |
|---|---|
| Hosts allowed | `api.github.com` and `github.com`. Nothing else, enforced in `src/guard.ts`. |
| Auth | A token read from the **`gh` CLI keyring at scan time**. Never stored in the repo. |
| Methods | `GET` and `HEAD` only. |
| Endpoints | Core REST issues and repos, plus a throttled `search/issues` supplement |
| Budget | 5,000/hour. A full 12-repo scan costs **76** requests cold, **0** warm. |
| Measured | 12 core requests, 13 budget units, **0** backoffs, **0** failures, 4941/5000 remaining |
| Dead endpoint | `issues.atom` returns **HTTP 406** on every repo tested. `releases.atom` and `commits/main.atom` still return 200. |

Budget is read from `x-ratelimit-*` **response headers**, not from GitHub's `/rate_limit`
endpoint, which was measured to be a lagging view.

## Environment variables

**No `.env` file exists and none is needed.** `.gitignore` carries defensive `.env`, `.env.*`,
`*.pem` and `*.key` rules described in its own comment as *"none of these exist today, but
the repo is about to take outside eyes."*

The only environment variables the source reads are two conventions, both in
`src/report/style.ts`:

| Name | Purpose |
|---|---|
| `NO_COLOR` | Disable all colour output |
| `CI` | Disable colour and staging animation |

The launchd plist sets one more for its own subprocess:

| Name | Purpose |
|---|---|
| `PATH` | launchd gives a minimal PATH; `gh` and `node` must both be findable |

**No values are recorded anywhere in this vault.**

## ⚠️ The burned credential

An **Aethereum MCP bearer token** was committed at the first commit in four files:
`.mcp.json`, `opencode.json`, `.cursor/mcp.json` and `.vscode/mcp.json`. Because it entered
at commit one, it was in every commit.

State as recorded by the repo itself:

- All four files are now **gitignored** and were untracked by `892ee1c`, `a48419f` and
  `33a3a0d` on 2026-08-15.
- They now read the token **from the environment** rather than carrying it.
- `PROJECT.json` says the token *"has been purged from git history, but treat it as
  burned"*, and **"rotate the Aethereum bearer token"** is still an open item in its
  `ownerGated` list.

🔒 **None of those four files were opened by the audit that built this vault.** They were
identified by name from `.gitignore` and from the repo's own `CLAUDE.md`. No value is
recorded here, and no agent should open them.

## Aethereum / HIVE coupling

The repo's `CLAUDE.md` describes a required sync workflow against the Aethereum MCP server
(`share_intent`, `declare_contract`, `record_decision`, `ask_human`, `record_verification`).
The CLI is `aethereum@0.9.9`, installed globally but not on `PATH`, invoked as
`~/.npm-global/bin/hive`. The repo records that the sync was **paid off in Sprint D**: four
contracts declared, seven decisions with reasons, ten sprint-gate verifications.

This is a documentation and coordination dependency, not a runtime one. `ossq` runs fine
with Aethereum entirely absent.

## Related

[[(Note) The Guard]] · [[(Note) Data Models]] · [[(Note) System Architecture]] ·
[[(Report) Gaps & Questions]]
