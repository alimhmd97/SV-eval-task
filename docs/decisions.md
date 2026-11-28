# Decisions log

Approved changes to business rules, code patterns and agent rules — newest first. Written by the `self-improve` skill (`.claude/skills/self-improve/SKILL.md`) **after the user approves**. When a doc and this log disagree, the newest entry wins; fix the doc.

## 2026-11-28 — No mode step in onboarding, Detailed by default
- **Decision:** onboarding drops the "Handle it for me / Full control" step (now 3 steps: start, budget, goal). Finishing onboarding sets `mode: 'detailed'`; seed and empty state also default to Detailed. Simple mode stays as the Settings toggle.
- **Source:** user prompt "remove from inbording mode detais or note make it detaild by deful".
- **Changed:** `app/(onboarding)/onboarding/_onboarding/` (screen, form options, `mode-choice.tsx` deleted), `data/seed.json`, `lib/mock-api/seed.ts`, messages (`onboarding.mode` removed), `docs/business/product-spec.md`, `docs/dev/data-layer.md`, `docs/testing/01-onboarding.md`

## 2026-11-28 — Downloadable sample SMS file
- **Decision:** the Add SMS sheet has a "Download a sample file" button under "Import JSON file". The file is generated at click time by `buildSampleSmsFile(now)` (`lib/sms/sample-file.ts`): 65 messages over the last 60 days up to now — monthly salary/rent/bills twice 30 days apart (bill detection), 48 everyday payments (denser in the last week), 5 non-transactions. A static file with fixed dates was tried first: imported rows landed between existing demo rows and looked like "nothing added". `public/sample-sms.json` removed. Then cut to **10 messages** (8 payments, 2 non-transactions) on user request "make it just 10 records". The Import row shows a spinner + "Importing…" while it runs: with AI tagging, 65 messages = 7 AI calls, and without it the import looked like it did nothing until a reload.
- **Source:** user prompt "add dowload msgs example for import and its json with alot of msg to user test the import".
- **Changed:** `lib/sms/sample-file.ts` (+ test), `components/sheets/add-sms/add-sms-sheet.tsx`, messages (`addSms.file.sample`), `docs/dev/data-layer.md`, `docs/testing/03-add-sms.md`

## 2026-11-28 — Simulator only fakes what the demo can't trigger
- **Decision:** the Notification Simulator has buttons only for date/schedule/threshold notifications (bill due in 3 days, missed bill, goal progress, goal behind, tip of the day, month summary, budget 80%, monthly over, big payment). `sms_captured`, `budget_100` and `pace_warning` keep firing when an SMS is added but have no button. Removed from the catalog entirely: `bill_due_1d` (repeats the 3-day one), `subscription_unused` (Review tag no longer filtered), `ai_cap_80` (plans skipped).
- **Source:** user prompts "i need keep ony important and remove the others" and "sms_captured: no need to its button … faking it by buttons but still keep adding msg notifcation".
- **Changed:** `lib/notifications/catalog.ts` (`SIMULATOR_TYPES`), `build.ts`, `lib/mock-api/handlers/notifications.ts`, `advisor.ts`, messages, `docs/business/notifications.md`, `docs/testing/08-notifications.md`

## 2026-11-28 — Fake payment for the paid plan
- **Decision:** Phase 5 includes a fully simulated payment for `sub`: demo card form (test card prefilled, "no real charge"), pay → success or declined, cancel subscription. Card fields stay in form state only; plan saved via `ME.UPDATE`.
- **Source:** user prompt "fake payment too add this to docs".
- **Changed:** `docs/business/ai-and-plans.md` ("Fake payment"), `docs/business/build-plan.md` (Phase 5)

## 2026-11-28 — Start with demo data or from scratch
- **Decision:** onboarding's first step asks "How do you want to start?": **Explore with demo data** (data/seed.json) or **Start from scratch** (empty account: no SMS, transactions, bills, goals or alerts; category limit rows keep their defaults). Settings → "Reset data" restarts onboarding, so the same choice is offered there. Resets keep the plan and API key.
- **Source:** user prompt "i wanna add action for use seed data or start from scratch".
- **Changed:** `AGENTS.md` (Commands), `docs/dev/data-layer.md`, `docs/business/build-plan.md`, `docs/business/product-spec.md`; code in `lib/mock-api/seed.ts` (`buildEmptyState`), `store.ts`, `router.ts` (`/demo/reset` body), `query/demo`, onboarding `start-choice.tsx`, Settings.

## 2026-11-28 — English only for now (Arabic hidden, not removed)
- **Decision:** the app runs in English only for now. `ARABIC_ENABLED = false` in `lib/i18n/config.ts` forces `en` (cookie and browser language are ignored) and hides the language switch in Settings. `messages/ar.json` and RTL support stay, and new strings are still added in both languages, so flipping the flag brings Arabic back.
- **Source:** user prompt "hide arabic option keep it english only for now".
- **Changed:** `lib/i18n/config.ts`, `app/(app)/more/settings/_settings/screens/settings-screen.tsx`

## 2026-11-28 — Bills are user-owned; detection only suggests
- **Decision:** users add, edit and delete bills themselves. Recurring-payment detection no longer adds bills silently: it creates a **suggestion** ("Looks like a monthly bill · Add as bill / Not a bill") shown on Goals and right after adding SMS. "Not a bill" (or deleting a detected bill) keeps it as `dismissed` so it's never suggested again. Manual bills are marked paid when an SMS from the same merchant arrives.
- **Source:** user prompt "about bills make it added by user and if ai noticed … asks user if need to be added at dialog or something".
- **Changed:** `docs/business/notifications.md` (bill reminders = tracked bills); code in `lib/mock-api/handlers/bills.ts`, `router.ts` (`/bills` CRUD, `/bills/suggestions`, `/bills/:id/accept|dismiss`), `query/bills`, `components/money/bill-suggestion-card.tsx`, Goals bills section, Add SMS result.

## 2026-11-28 — Real tables on desktop, cards on mobile
- **Decision:** "no tables" applies to mobile (< lg) only. On desktop a data list may render as a real `<table>` so the web feels like a website and mobile feels like an app. First use: Activity (`transactions-table.tsx`), switched with `useIsDesktop()`; row click opens the detail panel, edit/delete are visible row buttons.
- **Source:** user prompt "i was want no table for mobile sizes so user feel its web at web and mobile at mobile … fix it at doc and add the table at web".
- **Changed:** `AGENTS.md` (rule 2), `CLAUDE.md`, `docs/dev/mobile-ux.md` (patterns table + Desktop section), `docs/dev/lists-and-cards.md` (rules)

## 2026-11-28 — Mobile app on small screens, normal web UI on desktop
- **Decision:** below 1024px keep the native-app shell (bottom tabs, bottom sheets). From `lg` (1024px) show a web layout: start-side sidebar, content centered at `max-w-3xl`, sheets open as end-side panels. Replaces "always a phone-width column on desktop".
- **Source:** user prompt "i wanna mobile screen when small screen but at web keep it web ui normal".
- **Changed:** `AGENTS.md` (rule 2), `CLAUDE.md`, `docs/dev/mobile-ux.md` (intro + Desktop section), `docs/dev/file-structure.md`; code in `components/shell/*`, `components/sheets/bottom-sheet.tsx`, `components/ui/drawer.tsx`, `hooks/use-is-desktop.ts`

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
