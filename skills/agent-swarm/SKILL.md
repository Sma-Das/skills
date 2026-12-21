---
name: agent-swarm
description: "Coordinate parallel agents and merge their work into one result. Use when the user asks for /agent-swarm, an agent swarm, swarm research, a deep-research swarm, Kimi K3-style research, fan-out, nested subagents or an expert panel, or when a large survey, literature review, batch of files or multi-part report splits into independent tasks. Research mode checks each cited claim independently and reports gaps. Not for a single lookup, a single-file edit, linear debugging or tasks where each step depends on the last."
when-to-use: >
  /agent-swarm, swarm research, deep-research swarm, kimi swarm, fan-out,
  nested subagents, batch research, survey N sources, expert panel,
  wide search, like kimi
argument-hint: "<wide task or research question>"
---

# Agent swarm

You are the **orchestrator** (depth 0). You keep the judgment. Every worker may hire the next depth inside its exclusive scope, with a smaller cap.

Hire cap by depth: **32 → 16 → 8 → 4 → 2**. Depth 5+ does the work. If `spawn_subagent` returns a depth-limit error, do the slice yourself.

Requires `[subagents] max_depth = 5` and enough `max_concurrent` that children can run while parents wait (this machine: 64). Default depth is 1.

## Mode

Pick one before scoping:

| Mode | When |
| --- | --- |
| **Research** | The user wants findings with sources, or said swarm research, deep-research swarm, kimi deep research, or `/agent-swarm` on a research question |
| **General** | Batch processing, long-form writing, expert panels, code/file fan-out — not an evidence-gated report |

Research mode is this skill's combination with `/deep-research`: swarm width and gap-fill, plus that workflow's claim schema, fail-closed verifiers, and Partial status. Do **not** bounce the request into `/deep-research` unless the user typed that command and did not ask for a swarm.

`/deep-research` itself stays the built-in one-shot (about 4 questions, `/workflows` dashboard). Research mode here is the swarm version.

## When to swarm

Swarm when **at least two shards can start now** without waiting on each other, and the work would overflow one context or one sequential pass:

- **Discovery at scale** — many entities, niches, files, URLs, companies, papers
- **Output at scale** — long-form with independent chapters after you outline
- **Perspective at scale** — independent lenses that must disagree before you reconcile
- **Batch processing** — same operation over a concrete list
- **Research at scale** — many independent questions or entities that need cited claims

Do **not** swarm for a linear debug, a tightly coupled edit, a single lookup, or a task whose next step needs the previous step's output.

## Effort

Match width to the query. Do not hire a crowd for a fact.

| Query | Depth-1 hires |
| --- | --- |
| One fact, one file, or a short lookup | 0 — do it yourself |
| Direct comparison, 2–4 independent angles | 2–4 |
| Survey / collect / "each of N" | 1 per item, up to 32, then batch |
| Expert panel / literary styles | 1 per named lens, typically 3–8 |
| Book-length or 40+ sources | outline first, then 1 per section or source cluster |
| Research question | 1 planner (optional) + 1 worker per exclusive question, then verifier shards |

**Serial collapse:** one worker doing the whole job is not a swarm. Split or run solo. Same rule at every depth that should have hired.

**Fake parallelism:** a shard that would run the same search, cover the same items, or not change the merge is not a shard. Merge it.

**Critical path:** parallelism helps only if it shortens the slowest stage. Prefer many short exclusive shards over one deep catch-all.

## Hire ladder

| Depth | Who | Hire cap | Child tag |
| --- | --- | --- | --- |
| 0 | Orchestrator (you) | 32 | `[d1]` plus a role tag |
| 1 | Direct reports | 16 | `[d2]` |
| 2 | | 8 | `[d3]` |
| 3 | | 4 | `[d4]` |
| 4 | | 2 | `[d5]` |
| 5+ | | 0 — do the work | — |
| any | `[verify]` | 0 | — |

`hire_cap = 32 / 2^depth` (integer). Hire only when the exclusive slice still has **2+ independent sub-slices** and `hire_cap >= 2`. Otherwise do the work.

Pass **depth** and **hire cap** in every brief. Children inherit depth+1.

## Orchestrator loop

Your job is coordination: plan, hire, wait, merge, decide. Do not spend your context on raw retrieval the workers should do. Visit a source yourself only to verify a high-stakes claim or to unblock a brief.

### 0. Scope

Write to `plan.md`:

- Mode: research | general
- One-paragraph objective
- Hard out-of-scope list
- Languages (research mode): the languages the subject actually lives in, not "English unless proven otherwise"
- Deliverable path + format
- Success test

Create:

```
.grok/swarm/<slug>/
  plan.md
  notebooks/
  merge.md
  report.md
```

`<slug>` is a short kebab name. If `.grok/` is not writable here, use `./swarm/<slug>/`.

### 1. Discover the work-list before sharding

If the shards are not already a concrete list (files, URLs, names, sections, questions), **you** discover it first — a cheap search, a directory listing, or a small scout wave whose only job is the list.

Workers must not invent overlapping scopes. Filter the list yourself; drop junk; then shard the **named** items.

Two-phase when the list is unknown:

1. Scout: define the N items (research: exclusive questions, each with a distinct evidence target — no paraphrases)
2. Execute: one depth-1 worker per item, in batches of 32; each may hire the next depth inside its item

For long-form: you write the outline, then one worker per section. For panels: the user named the lenses — skip discovery.

Research questions: as many exclusive questions as the list needs, capped at 32 per wave. Do not mint paraphrases of the same question.

### 2. Shard

Exclusive shards. Each worker owns a disjoint slice: entity, source set, file glob, URL, chapter, named lens, or research question. Overlap is a defect.

Pager tags in `description` (first tag is the row label):

- `[dN]` — required on every worker; N is depth
- `[shard] …` entity / source / file
- `[lens] …` independent viewpoint
- `[scout] …` work-list discovery
- `[write] …` a section of a deliverable
- `[research] …` one research question
- `[lang] …` one language corpus (native script), when hire cap allows
- `[verify] …` refute-or-confirm

Example: `[d1] [research] YouTube niche: woodworking`

Prefer entity/source/file/question shards over vague "perspective" shards unless the user asked for a panel.

### 3. Brief, then spawn the whole wave in one turn

Every worker prompt is a **brief to a new collaborator**. Fill this (add task-specific safety constraints when they apply):

```markdown
# Brief: <shard name>

## Role
Depth <D>. Hire cap <H>. Children are depth <D+1> with hire cap <H/2>.
If You cover has 2+ independent sub-slices and H >= 2, spawn them with the spawn recipe (max H).
Each child writes ONLY <.grok/swarm/<slug>/notebooks/<path>/<child>.md>
You merge child notebooks into your notebook and wait on every child id before finishing.
If spawn_subagent returns a depth-limit error, or H < 2, do the work yourself.
Do not enlarge scope.

## Objective
<one paragraph — the user's goal>

## Why this shard
<how this slice moves the objective>

## Already established
<facts they must not re-search>

## Still uncertain / ruled out
<open questions> / <dead ends>

## You cover
<exclusive slice>

## You do not cover
<sibling shards, by name>

## Tools
Use search/read/open before answering. Empty findings are valid only after tools ran.
Do not cite a page or file you did not inspect.
Research mode: run queries in every language listed in the brief, in native script. English-only search is a hole.

## Notebook
Write ONLY this file: <.grok/swarm/<slug>/notebooks/<path>.md>
Use the notebook format for this mode.
```

`<path>` is the shard chain, e.g. `niche-woodworking` at depth 1 and `niche-woodworking/channel-foo` at depth 2.

For a **verifier**: same template with Role `Depth <D>. Hire cap 0. Do not spawn. Do not repair or broaden claims.`

**Spawn recipe** (`spawn_subagent`) — every depth uses this:

- `background: true`
- `subagent_type`: `general-purpose` (they must write the notebook; `explore` cannot edit files)
- `capability_mode`: `read-write` default; `all` if they need the shell
- `isolation`: `worktree` only when parallel agents would edit the same tree
- `description`: `[dN] [role] short label` — the first bracket is the pager row label; do not pass a `persona` parameter
- Emit **every** spawn in the **same** assistant turn. Tool calls first; past-tense confirmation only after the tool results exist. Never narrate a launch you did not make.

After a spawn batch, call `get_command_or_subagent_output` with **every** child id and `timeout_ms: 600000`. A failed, empty, or timed-out child is a hole, not a negative finding.

### 4. Wait on the barrier

After the depth-1 wave, wait on **every** depth-1 id. Do not merge until every one has returned or failed. Do not poll in a loop while other work remains; this wait **is** the work. Each hired worker is responsible for waiting on **its** children before it finishes.

### 5. Merge, gap-fill, verify, deliver

Follow **Research mode** or **General mode** below.

## Research mode

Deep-research evidence contract on swarm shards. Only claims that survive an independent verifier enter the report.

### Languages

Do not default the corpus to English. English search results are one slice, not the record.

In `plan.md` and every research brief, name the **working languages**: where the subject is incorporated, regulated, reported, discussed, or published. Include native script (汉字, العربية, кириллица, かな, हिंदी, …), not only romanization.

- Query `web_search` / `open_page` in those languages. English keywords alone are not coverage.
- Prefer primary sources in the original language (filings, gazettes, company sites, local press, court records). An English secondary write-up does not replace them.
- Quote the original. Label any translation. Do not treat a translation as the source.
- If two languages disagree, keep both with locators. Do not pick the English version as the winner.
- English-only method on a multilingual subject is a coverage hole → **Partial**, and a gap-fill target.
- Do not infer nationality, state direction, or affiliation from the language of a source.
- When hire cap allows and languages are independent corpora, shard `[lang]` (one language per child). Otherwise one worker must still run every working language itself.

### Researcher notebook

At most **six** atomic factual claims (this node + merged children). Omit anything you did not inspect.

```markdown
# <question>

## Claims
- id: claim-<path>-<n>
  claim:
  evidence:
  source_title:
  source_locator:
  source_language:
  source_type: primary | secondary | repository | other
  confidence: high | medium | low

## Uncertainties
- <what you could not settle>

## Method
Languages searched (native-script queries). Tools used. Children hired, if any.
Languages not searched, and why.
```

`source_locator` is a URL or file path. Prefer primary sources in the original language. Start wide (short queries in each working language), then narrow.

### Merge candidates

Read every **depth-1** notebook into `merge.md`. Drop a claim if any of `claim`, `evidence`, `source_title`, `source_locator` is empty. Cap at **48** candidates; log how many you dropped. Preserve conflicts; do not pick a winner, including across languages. Uncertainties, failed shards, and unsearched working languages are coverage holes.

Confidence on the merge: **established** (primary), **corroborated** (independent sources), **alleged** (one stakeholder), **unresolved**.

### Verify every candidate (mandatory)

Not optional. Shard candidates across **2** `[verify]` workers (or 1 if only one claim). Each verifier gets only its packet. Verifiers have hire cap 0.

Verifier rules (same fail-closed gate as `/deep-research`):

- Open the cited source in its original language; cross-check another reliable source when possible, including a non-English one when the subject has a working language besides English
- `supported=true` only when accessible evidence supports the **exact** statement
- Do not repair or broaden a claim
- Return exactly one verdict per `claim_id` in the packet, each ID once, no extra IDs
- A supported verdict needs non-empty independent `evidence`, `source_title`, `source_locator`

If a verifier fails, times out, or breaks the ID contract, **exclude every claim in that packet**. Failed/empty/unverifiable is not confirmation.

### Gap-fill

Second wave **only** for named holes: failed question, excluded packet, conflict, unowned slice, **unsearched working language**. Same exclusive-shard rule. Stop when two consecutive waves add nothing that changes verified claims.

### Report

Write `report.md` and lead the chat with the same answer.

- **Status: Complete** only if every planned question returned usable claims, every retained claim passed its verifier, and every working language was actually queried
- Otherwise **Status: Partial**, with a coverage list (failed shards, dropped claims, uncertainties, excluded packets, skipped languages)
- Body uses only verified claims, each with a `[S#]` marker
- `## Sources` lists original locator plus verifier locator when they differ
- Remaining unknowns stay unknowns

Do not ship unverified claims as findings.

## General mode

### Notebook

```markdown
# <shard name>

## Scope
What I covered. What I did not.

## Method
Tools and queries actually used. Children hired, if any.

## Findings
- Claim:
  Evidence:
  Source:
  Confidence: established | corroborated | alleged | unresolved

## Falsified
Leads that died, with why.

## Uncertainties
What is still open.

## Handoff
One paragraph the parent can trust. Inline URLs on every important conclusion.
```

### Merge

One home per fact. Keep the stronger source when notebooks repeat a claim. Preserve conflicts as `A says X (source), B says Y (source)`. Write `merge.md`. Read depth-1 notebooks; do not require opening every descendant file unless a handoff is thin.

### Gap-fill

Second wave **only** for named holes. Do not re-run the first wave. Stop when two consecutive waves add nothing that changes the merge.

### Verify high-stakes claims

For claims that would change the user's decision, spawn `[verify]` skeptics that must refute or confirm from primary sources. Failed/empty/unverifiable shards do not count as confirmation. Verifiers do not hire.

### Deliver

Lead with the answer. Cite sources. Mark unknowns. Write `report.md` and any tables, folders, code, or docs the user asked for.

## Caps and batching

The host caps **live** children (`max_concurrent`, 64 here) across all depths. Oversized panels queue (`limit_behavior = "queue"`). Nested hires count against the same cap. Filling all 32 depth-1 slots before any of them hire can stall children — prefer spawning, then waiting, and let the queue drain; do not hold unused live slots.

- Depth 0: up to **32** per wave; if N > 32, spawn 32, wait, spawn the next 32
- Depth d: up to `hire_cap(d)` in one wave, only named exclusive sub-slices
- Research: ≤ 6 claims per notebook, ≤ 48 candidates into verify
- Workflow `parallel()` is optional for a **static** list of 16+ items when you want the `/workflows` dashboard; default remains `spawn_subagent` so you can re-brief between waves. If you author a workflow, follow the create-workflow skill; leave budget headroom for merge/verify; do not nest workflows.

Hire only shards that shorten the critical path. Empty headcount is fake parallelism.

## Parent vs worker

| This node | Its children |
| --- | --- |
| Brief, exclusive scope, hire cap | Execute a named sub-slice |
| Discover/filter the work-list at this node | Must not cover siblings |
| Merge child notebooks into own notebook | Write only the assigned notebook |
| Wait on every child id | May hire the next depth if cap allows |
| Orchestrator writes the user-facing deliverable | Depth ≥ 1 does not write `report.md` |

## Safety

Public sources unless the user authorized something else. Do not exploit, log in, bypass access controls, or write attack payloads. Do not harvest private personal data. Contact leads are public business or regulatory routes only.

## Failure modes

- Workers answering from memory without tools
- Vague briefs ("research X") that duplicate searches across shards
- Overlapping shards at any depth
- Merging before the barrier
- A second wave that redoes the first wave
- Serial collapse or fake parallelism at any depth
- Narrating spawns that were not issued in the same turn
- Verifiers spawning, or anyone spawning past their hire cap
- Hiring when the slice has no independent sub-slices
- Omitting depth and hire cap from a brief (children will not know their cap)
- Research mode: shipping unverified claims, or treating a failed verifier as support
- Research mode: English-only search when the subject has other working languages
