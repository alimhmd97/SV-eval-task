# Build Plan

Build one phase per session. At the end of each phase: `bun run validate`, then report what was built, how to test it, and what is next. Do not start the next phase until the user says so. Then run the `self-improve` skill.

**The POC is front-end only.** No backend, no database. Data is imported from `data/seed.json`, processed in the browser, and saved to `localStorage` through the mock API in `lib/mock-api/` (see `docs/dev/data-layer.md`).

## Phase 1 — App shell and UI with demo data ✅ done

- Next.js + Tailwind + shadcn-style primitives, providers, `next-intl` (en/ar, RTL, cookie locale).
- Demo data: `data/seed.json` (~60 SMS relative to today, budgets, goal, bills, alerts) → regex parser + tagger → `localStorage`. In-browser mock API with the same shapes as a real API.
- App shell: top app bar, bottom tab bar, safe areas, page transitions (`docs/dev/mobile-ux.md`).
- All screens from `product-spec.md` with demo data; Simple/Detailed toggle works.
- Regex SMS parser + rule-based tagger (`lib/sms/`), no AI.
- Add SMS bottom sheet: paste, import list, **import JSON file**, "Simulate incoming SMS".
- Settings → "Reset data"; onboarding starts with "Explore with demo data" or "Start from scratch".

## Phase 2 — Money logic and notifications simulator

- `lib/finance/`: pace, projection, savings required, category thresholds, recurring-bill detection — pure functions with unit tests. (Pace, savings-required and bill due dates already exist from Phase 1; extend them.)
- Home bars wired to the full calculations.
- Notification catalog, banner, Inbox and the Notification Simulator (`notifications.md`). Notifications are saved through the mock API (`NOTIFICATIONS.CREATE`).

## Phase 3 — AI tagging

- AI needs a secret OpenRouter key, which can't live in the browser. Before starting, agree with the user on the one server piece this needs (see `ai-and-plans.md` → "Where AI runs").
- `lib/ai/router.ts`, Zod contract, retry and regex fallback.
- SMS parsing uses AI when the user has a plan with AI; the mock API keeps the regex path as fallback.
- Token usage logged in dev.

## Phase 4 — Advice and chat

- Tip of the day, month summary, advisor chat (streaming), usage counter + cap + meter.

## Phase 5 — Plans

- Plan picker for the three plans: `free` (basic, no AI), `byok` (own API key), `sub` (paid).
- BYOK key field (encrypted, masked display, remove key).
- Fake payment for `sub`: demo card form, pay → success / declined, cancel subscription (`ai-and-plans.md` → "Fake payment").

## Phase prompt (paste into Claude Code, change the number)

```text
Read AGENTS.md and every doc it lists for Phase N. Build Phase N only from
docs/business/build-plan.md. Front-end only: use data/seed.json and the
mock API in lib/mock-api — no backend, no database. Follow
docs/dev/mobile-ux.md strictly: this must feel like a native mobile app
(bottom tabs, card lists, bottom sheets, no tables). Use the exact patterns
in docs/dev/ for file structure, forms, data layer and lists. When done, run
bun run validate, tell me how to run it and what to test on a 390px-wide
screen in English and Arabic, then run the self-improve skill.
```
