# Build Plan

Build one phase per session. At the end of each phase: `bun run validate`, then report what was built, how to test it, and what is next. Do not start the next phase until the user says so.

## Phase 1 — App shell and UI with fake data

- Next.js + Tailwind + shadcn setup, providers, `next-intl` (en/ar, RTL), Prisma + SQLite, seed with ~60 SMS.
- App shell: top app bar, bottom tab bar, safe areas, page transitions (`docs/dev/mobile-ux.md`).
- All screens from `product-spec.md` with seeded data; Simple/Detailed toggle works.
- Regex SMS parser + rule-based tagger (`lib/sms/`), no AI.
- Add SMS bottom sheet with "Simulate incoming SMS".

## Phase 2 — Money logic and notifications simulator

- `lib/finance/`: pace, projection, savings required, category thresholds, recurring-bill detection — pure functions with unit tests.
- Home bars wired to real calculations.
- Notification catalog, banner, Inbox and the Notification Simulator (`notifications.md`).

## Phase 3 — AI tagging

- `lib/ai/openrouter.ts` (server only), `lib/ai/router.ts`, Zod contract, retry and regex fallback.
- `POST /api/sms/parse` uses AI when the user has a plan with AI.
- Token usage logged in dev.

## Phase 4 — Advice and chat

- Tip of the day, month summary, advisor chat (streaming), usage counter + cap + meter.

## Phase 5 — Plans

- Plan picker, BYOK key field with AES-256-GCM encryption, masked display, remove key, fake payment confirm for `sub`.

## Phase 1 prompt (paste into Claude Code)

```text
Read AGENTS.md and every doc it lists for Phase 1. Build Phase 1 only from
docs/business/build-plan.md. Follow docs/dev/mobile-ux.md strictly: this must
feel like a native mobile app (bottom tabs, card lists, bottom sheets, no
tables). Use the exact patterns in docs/dev/ for file structure, forms, data
layer and lists. When done, run bun run validate, then tell me how to run it
and what to test on a 390px-wide screen in English and Arabic.
```
