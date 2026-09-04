---
id: 5e97d010-47a2-49ed-ad7f-32f40e9accf6
title: "adr-writer"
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

# adr-writer

**Record an architectural decision so the next agent does not relitigate it.** This project
already carries seven locked decisions and six masterplan amendments; new ones join them in
[[(Note) Locked Decisions]].

## When to write one

Write an ADR when a choice **closes a door**: an architecture inversion, a dependency added
or refused, a rule that becomes structural rather than advisory, or a metric that changes.
Do not write one for a refactor that anyone would undo freely.

The bar this project set: every decision in `PROJECT.json`'s `built.decisions` array is a
`what` plus a `why`, and every `why` names **the failure it prevents**.

## The shape

```markdown
### <What was decided, as a statement>

**Decided** 2026-MM-DD · **Status** accepted | superseded by <link>

**Context.** What was true when the question came up. Numbers if there are any.

**Decision.** One sentence, in the present tense.

**Why.** The failure this prevents. Not the benefit it delivers.

**Consequences.** What is now harder, and what is now impossible.

**Evidence.** The measurement, the file, or the quoted policy that decided it.
```

## Where it goes

Append to [[(Note) Locked Decisions]] under a dated heading. That note already carries three
groups: the seven locked decisions, the two that changed, and the decision the research
broke. Add to the right one.

If a decision **supersedes** an earlier one, do not delete the earlier one. Mark it
⚠️ **superseded** and link forward. Two decisions in that note are already marked this way,
which is the pattern to follow.

## Mirror it back to the repo, or say why not

The repo's own `CLAUDE.md` holds the canonical locked-decisions list and `masterplan.md`
holds the amendments. **Repo wins over note.** If a decision is real, it belongs in the
repo's documents, and this vault records it. If you cannot edit the repo in this session,
say so in [[(Report) Gaps & Questions]] rather than letting the two drift — four such drifts
are already logged there.

## Then

`flint sync`, log a `note-update` op, and run [[vault-audit]].

## Related

[[(Note) Locked Decisions]] · [[(Report) Gaps & Questions]] · [[(Note) Git History]]
