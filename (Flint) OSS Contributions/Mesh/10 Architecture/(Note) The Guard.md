---
id: 19efb5dd-a05e-4266-84ba-d62bc333b0d6
title: "The Guard"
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
source_path: "/Users/brunojaamaa/Desktop/oss-contributions/src/guard.ts"
---

# The Guard

**`src/guard.ts` is the product.** Everything else is a triage tool; the guard is the reason
the triage tool is safe to run at all. The repo's stated rule: if `test/guard.test.ts` ever
fails, nothing else in the repo matters.

**Nothing in this codebase may call `fetch` or spawn `gh` except through here.**

## What it refuses

| Check | Behaviour |
|---|---|
| HTTP method | Only `GET` and `HEAD` leave the process. Anything else throws `WriteAttemptError`. |
| Protocol | Non-`https:` throws. |
| Host | Only `api.github.com` and `github.com`. Anything else throws. |
| Unparseable URL | Throws. |
| `gh` subcommand | Allowlist of `api` and `auth` only. |
| `gh auth` action | Only `token` and `status`. |
| `gh api --method` | Must be GET or HEAD if present. |
| `gh api -f / -F / --field / --raw-field` | **Refused unless `-X GET` is explicit.** |
| `gh api --input` | Always refused — it sends a request body. |

`guardedFetch` then forces `method: method.toUpperCase()` on the outgoing request regardless
of what the caller passed, so even a bypassed check cannot produce a write.

## The subtle one

```
gh api <path>            →  GET
gh api <path> -f k=v     →  POST
```

Passing field flags implies a request body, which silently flips `gh api` from a read to a
write. That is the exact shape of the search commands in the project's original brief. The
guard therefore tolerates field flags **only** when the method is pinned to GET explicitly.

## The call counter

`networkCalls` is a counter that `guardedFetch` increments on every request that actually
leaves the process. It exists so tests can assert that a code path made **zero** network
calls. The ccline statusline segment must never touch the network in its render path, and
that assertion is how it is proven rather than promised.

## Why it exists in these words

`modelcontextprotocol/python-sdk`'s CONTRIBUTING, quoted in the module's own header comment:

> No drive-by agents. PRs, issues, or comments produced by an autonomous agent with no
> human review get closed on sight. If your agent is auto-filing PRs against our open
> issues, stop.

An agent that opens PRs is the pattern being banned across the ecosystem. The guard makes
the difference structural rather than aspirational.

## The tests

**23 tests** in `test/guard.test.ts` try every non-GET method, every non-GitHub host, and
every shape of `gh` command that would write. CI runs them again as a separately named step,
`guard — read-only invariant`, so a failure reads as a design failure rather than a test
failure.

## Related

[[(Note) System Architecture]] · [[(Note) Test Suite]] · [[(Note) Locked Decisions]] ·
[[(Note) CI and Publishing]]
