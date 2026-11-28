---
name: self-improve
description: Learn from the current session and keep Flous AI's docs in sync — review the user's prompts, corrections and the actions taken, then PROPOSE updates to business docs (docs/business/*), code-pattern docs (docs/dev/*) or agent rules (AGENTS.md / CLAUDE.md), and apply them ONLY after the user approves. Use at the end of every task or phase, whenever the user corrects a pattern or changes direction ("no backend", "use X instead"), when code now differs from the docs, or when the user says "self-improve", "/self-improve", "update the docs from this session" or "remember this pattern".
---

# Self-improve: session → approved doc updates

Goal: every correction or decision the user makes is captured once, in the right doc, so the next session follows it without being told again. **Nothing is written without explicit approval.**

## 1. Collect signals from this session

Re-read the conversation and your own actions. Look for:

| Signal | Example | Usually goes to |
| --- | --- | --- |
| User changed direction / scope | "no backend, front only with JSON import" | `AGENTS.md` rules + `docs/business/build-plan.md` |
| User corrected how you did something | "don't use a modal here", "use segmented control" | `docs/dev/*` pattern |
| New product rule or feature detail | "import JSON file in Add SMS" | `docs/business/product-spec.md` |
| A pattern you invented and reused 2+ times | `useCloseOnHide`, meta spread on override | `docs/dev/*` |
| A gotcha that cost time (lint, build, types, runtime) | overriding `meta` dropped `invalidatesQuery`; `Number('1,250')` is NaN | the doc where the pattern lives |
| Code now differs from a doc | doc shows `app/api`, code has `lib/mock-api` | fix the doc (or ask whether the code is wrong) |
| One-off detail of this task only | a typo fix, a single color | **don't save** |

Also check quickly for drift:

```bash
grep -rn "TODO\|Phase [0-9]" docs AGENTS.md | head
```

and compare `docs/dev/file-structure.md` with the real folders.

## 2. Filter

Keep a proposal only if it is:
- **durable** (applies to future tasks), and
- **not already documented** (search `docs/` and `AGENTS.md` first — update the existing line instead of adding a new one), and
- **sourced** (you can point at the user's prompt or a concrete action/error).

Never include secrets, API keys, personal data, or the user's name/email.

## 3. Propose (do not edit yet)

Show a short numbered list. For each item:

```
1. [dev] docs/dev/data-layer.md › "Query client"
   Why: you said "…" / spreading meta lost invalidation (bug found in Settings)
   Change: + **Overriding meta:** spread the original: { ...opts.meta, toastOnSuccess: false }
```

Group as **Business**, **Code patterns**, **Agent rules**. Keep each change to the smallest edit (a line or a short section). Then ask the user to approve — use the AskUserQuestion tool with `multiSelect: true` (one option per item, plus "None") when available; otherwise ask "Approve which? (e.g. 1,3 / all / none)".

## 4. Apply only what was approved

- Edit existing sections; keep the docs' style (short bullets, tables, real code from this repo).
- Never remove the `<!-- BEGIN:nextjs-agent-rules -->` block in `AGENTS.md`.
- A new doc file only if the user approved creating it — then add it to the "Read before you code" table in `AGENTS.md`.
- If an approved item means **code** must change to match the docs, don't change code silently: list it as a follow-up and ask.
- Don't commit (the user reviews the working tree).

## 5. Log the decision

Append one entry per approved item to `docs/decisions.md` (newest first):

```md
## 2026-11-28 — Front-end only POC
- **Decision:** no backend or database; data from data/seed.json via lib/mock-api.
- **Source:** user prompt "why prisma and backend i need only front…"
- **Changed:** AGENTS.md, docs/dev/data-layer.md, docs/dev/file-structure.md
```

Use the real date. Rejected proposals are not logged (but don't propose them again in the same session).

## 6. Report

One short message: what was applied (files), what was skipped, any follow-ups that need code changes. If code was touched, run `bun run validate` and say the result.
