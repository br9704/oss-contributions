# Engineer Prompt — The OSS Contribution Engine
# Build GitHub reputation with contributions that actually get merged, and a weekly loop that finds them.

---

## The goal, stated honestly

Bruno wants a stronger GitHub presence. The naive version of this — an agent that mass-produces PRs — is **actively harmful in 2026** and would burn his name in the exact ecosystem he's trying to join. This prompt builds the version that works: **an agent that finds and triages; a human who contributes.**

Two deliverables:
1. **A researched target list + a repeatable workflow** for landing real PRs
2. **A weekly agentic scan loop** that surfaces candidate issues into a queue for Bruno's review — and stops there

---

## READ FIRST: the 2025–26 maintainer backlash (this constrains the whole design)

Maintainers have been overwhelmed by AI-generated contributions and have responded with hard policy. Verified:

- **curl killed its bug bounty (Jan 2026)** after AI-fabricated reports pushed valid submissions below ~5%. Stenberg: *"never report a bug… unless you actually understand it – and can reproduce it."*
- **Ghostty** (Hashimoto): AI policy banning drive-by submissions + a **vouch system** — first-time contributors must introduce themselves before code is considered.
- **tldraw** auto-closes external PRs by default. **llama.cpp** banned AI-generated PR descriptions. **QEMU, NetBSD, Gentoo, Zig**: outright bans. **Linux kernel, LLVM, Fedora**: allowed *with mandatory disclosure* (`Assisted-by:` trailers).
- **LangChain's framing:** *"Mass automated contributions represent a denial-of-service attack on our human effort."*
- **fastmcp's CONTRIBUTING** is the norm now: PRs that look like unedited LLM output get closed on sight; agents must not post "claiming" comments; AI-assisted work must be *indistinguishable from thoughtful human contributions*.

**The operating rules that follow from this, and they are not optional:**

| Rule | Why |
|---|---|
| The agent **finds and triages**. It never opens a PR. | Auto-PRs are the exact pattern being banned |
| **Issue-first**, always. Comment on / get assigned the issue before writing code | Required by fastmcp, pydantic-ai, and increasingly everyone |
| **Low volume: 1–2 PRs/month.** | Volume is the spam signal. One merged PR into a real project beats twenty typo fixes |
| **Always run the code.** Never submit a fix you haven't reproduced and verified | This is the curl rule, and it's the whole difference |
| **Write PR descriptions in Bruno's own voice** | Detectable LLM prose gets closed |
| **Disclose AI assistance where the project requires it** | Kernel/LLVM/Fedora style `Assisted-by:` |

---

## Part 1 — The target list (verified Aug 2026)

### Tier 1 — best fit for an MCP-ecosystem identity

Bruno has shipped production MCP infrastructure (Aethereum, ~2k npm installs). That makes him one of a small number of people who can meaningfully fix things here — lean into it hard.

| Repo | Stars | Notes |
|---|---|---|
| **modelcontextprotocol/servers** | ~89.5k | ⚠️ **No longer accepts new servers or README listings** (those go to the registry). DOES accept: bug fixes, usability improvements, and PRs demonstrating underused protocol features (Resources, Prompts, Roots). TS tests use vitest. |
| **modelcontextprotocol/typescript-sdk** | ~13.2k | Anthropic-maintained, daily activity, real issue backlog. SDK fixes are high-signal. |
| **modelcontextprotocol/python-sdk** | ~24.0k | Same. |
| **modelcontextprotocol/inspector** | ~10.7k | React/TS debugging UI — **ideal for a design-focused developer.** UI/UX issues are abundant and underserved here. Best single entry point. |
| **jlowin/fastmcp** | ~27.2k | Unusually contributor-friendly *if you follow the rules*: issue-first mandatory (`Fixes #123`), except issues labelled `prs welcome`. "A well-written issue is often more valuable than a pull request." |

### Tier 2 — stack fit (Next.js / TS)

**vercel/ai** (~26.2k — perfect stack fit, provider adapters constantly need fixes) · **mastra-ai/mastra** (~27.2k, TS agent framework, `good first issue` label) · **continuedev/continue** (~35.5k, strong good-first-issue culture) · **browserbase/stagehand** (~23.9k) · **pydantic/pydantic-ai** (~19.3k — trivial doc fixes need no issue; non-trivial requires assignment first, unaligned PRs auto-closed) · **block/goose** (~52.8k) · **crewAIInc/crewAI** (~57.1k, Python)

### Tier 3 — the tutorial repos (real, but lower signal)

**NirDiamant/agents-towards-production** (~21.3k, pushed Jul 2026) is the best of these and explicitly wants **tools/infrastructure tutorials — monitoring, deployment, security, MCP.** A production-MCP tutorial from someone who has shipped one is precisely on-brief. Requirements: `tutorials/your-name/` with README.md, working `app.py`, notebook or tutorial.md, pinned `requirements.txt`, `assets/`; external links need UTM tags; they reject promotional content and verbose fluff. Note the repo license is **non-commercial** — content you write becomes theirs under it.

Also viable: **NirDiamant/RAG_Techniques** (~29.1k), **NirDiamant/GenAI_Agents** (~23.8k). Same maintainer, same model.

**⛔ Drop `mlabonne/llm-course` from the plan.** 81.6k stars but **3 all-time contributors, no CONTRIBUTING.md, no push since Feb 2026.** It's a personal curriculum, not a community project — the only realistic contribution is a link addition, which is exactly the star-farming pattern to avoid. Excellent as *learning material*; useless as a contribution target.

**⛔ Also avoid:** `microsoft/autogen` (60k stars but abandoned since Apr 2026), `punkpeye/awesome-mcp-servers` (link-list additions read as star-farming).

---

## Part 2 — What actually signals competence

**Signals competence:**
- Bug fixes **with a reproducing test**
- Failing-test-first PRs
- Fixes for issues Bruno personally hit while using the tool — *his own MCP CLI gives him authentic bug-discovery surface area, which is the highest-quality issue source available to him*
- Small scoped features pre-agreed in an issue
- Provider/transport adapters in `vercel/ai` or the MCP SDKs
- Docs that document **behaviour he verified**, not rewording

**Reads as star-farming (do not do these):** typo/README PRs · badge and link additions · drive-by dependency bumps · mass "refactor for readability" PRs · adding his own projects to awesome lists.

---

## Part 3 — Build the weekly scan loop

**Architecture: a scheduled agent that produces a review queue, not PRs.**

```
weekly cron
  → query GitHub search API across a fixed watchlist
  → filter + score candidates
  → write to CANDIDATES.md (or a GitHub issue in a private repo)
  → notify Bruno
  → [HUMAN] Bruno picks one, comments on the issue, gets assigned
  → [HUMAN + agent as pair] reproduce → fix → test → PR in his voice
```

**Query patterns that work** (GitHub search qualifiers, identical in web UI and REST API):
```
is:issue is:open no:assignee label:"good first issue" org:modelcontextprotocol sort:created-desc
is:issue is:open no:assignee label:"good first issue","help wanted" repo:vercel/ai comments:<3
is:issue is:open label:"prs welcome" repo:jlowin/fastmcp
```
- `comments:<3` avoids contested issues · `no:assignee` avoids taken work · OR-labels supported since 2021
- API: `GET https://api.github.com/search/issues?q=...&sort=created&order=desc` — 30 req/min authenticated; a weekly poll over a fixed watchlist is trivially within limits
- Zero-auth fallback: every repo exposes `https://github.com/{owner}/{repo}/issues.atom` — filter client-side
- Per-repo `https://github.com/{owner}/{repo}/contribute` is GitHub's own curated entry list

**Scoring heuristic for the queue** — rank candidates by: stack match (TS/Python/MCP) · issue age (fresh = less likely contested) · maintainer response rate on recent issues · whether Bruno has used the tool · whether a reproduction is described.

**Build it with:**
- [ ] A scheduled task (weekly, Monday morning Melbourne time)
- [ ] A watchlist config file — the Tier 1 + Tier 2 repos above
- [ ] Output: `CANDIDATES.md` with 5–10 scored candidates, each with issue link, repo, why it fits, and the project's contribution rules (issue-first? disclosure required? vouch system?)
- [ ] **A hard guard in the prompt: the agent may not open PRs, may not comment on issues, may not "claim" work.** Its output is a file.

---

## Part 4 — The contribution workflow (per PR)

1. **Read the project's CONTRIBUTING.md in full.** Rules differ sharply (fastmcp: issue-first; pydantic-ai: assignment required; Ghostty: introduce yourself first). Violating them is an instant close.
2. Comment on the issue: what you understand the problem to be, how you plan to fix it. Ask for assignment.
3. **Reproduce the bug locally.** If you can't reproduce it, drop it and pick another.
4. Write the failing test first. Then the fix.
5. Run the full test suite. Run the linter. Match the project's style exactly.
6. PR description in Bruno's voice: what was broken, how you reproduced it, what you changed, how you verified. Link the issue.
7. Disclose AI assistance if the project requires it.
8. Respond to review promptly and without defensiveness. **The review conversation is more of the professional signal than the code.**

## Success metric

Not PR count. **One merged PR into `modelcontextprotocol/*` or `vercel/ai` is worth more than fifty merged typo fixes**, and is a permanent CV line. Target: 1–2 merged per month, trending toward the repos where "I maintain X" could eventually become true.

## Also worth doing (adjacent, high leverage, not part of the loop)

- **The MCP architecture writeup.** A technical post on Aethereum's contract-negotiation handshake — why it was designed that way, what broke in production. One good technical post outperforms a fourth repo and makes the other projects findable. The MCP work is Bruno's genuine differentiator and is currently undersold: very few candidates have shipped production MCP infrastructure.
- **Fix the framing on the existing products.** Sentinel, Poke AI and Aethereum should each have an **"Engineering"** section in their README covering the AI architecture, not just the product pitch.

---

## Decisions locked (Aug 2026)

- **Entry repo: `modelcontextprotocol/inspector` first.** (Bruno delegated; this is the call.) A React/TS debugging UI with abundant, underserved UI/UX issues — the exact overlap of Bruno's design edge and his MCP credibility. vercel/ai is the second lane once the first PR lands. Cadence confirmed: 1–2 genuinely-reviewed PRs/month; the agent never opens PRs.
