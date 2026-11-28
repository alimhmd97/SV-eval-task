# Decisions log

Approved changes to business rules, code patterns and agent rules — newest first. Written by the `self-improve` skill (`.claude/skills/self-improve/SKILL.md`) **after the user approves**. When a doc and this log disagree, the newest entry wins; fix the doc.

## 2026-11-28 — Self-improve loop
- **Decision:** at the end of each task, review the session's prompts and actions, propose doc updates, apply only approved ones, log them here.
- **Source:** user prompt "add self improve skill or doc to update business or code patterns after approval based on the prompts and actions…"
- **Changed:** `.claude/skills/self-improve/SKILL.md`, `docs/decisions.md`, `AGENTS.md` (rule 12, docs table, definition of done), `CLAUDE.md`

## 2026-11-28 — Docs live at the project root
- **Decision:** `AGENTS.md`, `CLAUDE.md` and `docs/` sit at the repo root next to the app (moved from `flous-ai-docs/flous-ai/`), so `docs/...` paths in prompts resolve. The Next.js managed block stays at the top of `AGENTS.md`.
- **Source:** Phase 1 prompt referencing `docs/business/build-plan.md`; user asked to make everything consistent.
- **Changed:** `AGENTS.md` (merged), `CLAUDE.md`, `docs/**`

## 2026-11-28 — Front-end only POC (no backend, no database)
- **Decision:** no Prisma, SQLite or `app/api/` routes. Demo data is imported on the fly from `data/seed.json`, processed in the browser, stored in `localStorage` through `lib/mock-api/`, which keeps real API shapes so a backend can replace it via `lib/fetcher/fetcher.ts` only. Phase 3 AI needs one thin server proxy for the secret key — confirm with the user first.
- **Source:** user prompts "why prisma and backend i need only front with import data on the fly its just proof of concept not real" and "we might use json file and import".
- **Changed:** `AGENTS.md`, `CLAUDE.md`, `docs/business/build-plan.md`, `product-spec.md`, `ai-and-plans.md`, `notifications.md`, `docs/dev/data-layer.md`, `file-structure.md`, `conventions.md`, `forms.md`, `lists-and-cards.md`

## 2026-11-28 — Docs aligned with the Phase 1 code
Applied as part of the user's "make sure everything is consistent" request (docs now describe what the code already does):
- **Overriding mutation `meta`:** spread the original (`{ ...opts.meta, toastOnSuccess: false }`), otherwise `invalidatesQuery` is lost. → `data-layer.md`
- **Money inputs:** values carry thousands separators; convert with `egpToPiastres()`, never `Number()`. → `forms.md`
- **Language-following stored text:** save key + params (tag reasons, seeded notifications), translate on read. → `conventions.md`
- **Locale without URL prefix under Cache Components:** cookie + inline boot script for `<html lang dir>`; root `<Suspense>` around `IntlProvider`. → `conventions.md`

## Pending proposals (not approved yet)
- **Close sheets when a route is hidden:** Next keeps visited routes mounted (React `<Activity>`), so screens close their sheets with `useCloseOnHide()` from `hooks/`. Proposed for `docs/dev/mobile-ux.md`.
