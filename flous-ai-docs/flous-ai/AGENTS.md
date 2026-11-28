# Flous AI — Agent Guide

Flous AI is a mobile-first web app for individuals in Egypt. It turns bank and wallet payment SMS into tagged transactions, budget alerts, savings progress and AI money advice. The first build is a **proof of concept**: SMS are pasted or simulated, and notifications are simulated with buttons.

## Read before you code

Read the docs that match your task. Do not guess patterns.

| When you are… | Read |
| --- | --- |
| Starting any session | this file + `docs/business/build-plan.md` |
| Understanding the product | `docs/business/product-spec.md` |
| Working on AI, plans, OpenRouter | `docs/business/ai-and-plans.md` |
| Working on alerts / notifications | `docs/business/notifications.md` |
| Creating files or folders | `docs/dev/file-structure.md` |
| Building any screen or component | `docs/dev/mobile-ux.md` (mandatory) |
| Building a list of items | `docs/dev/lists-and-cards.md` |
| Building a form | `docs/dev/forms.md` |
| Fetching or saving data | `docs/dev/data-layer.md` |
| Naming, imports, formatting, i18n | `docs/dev/conventions.md` |

## Commands

**Package manager: Bun. Never use npm or npx for installs.**

```bash
# Phase 1 must add these scripts to package.json:
# "lint": "eslint .", "typecheck": "tsc --noEmit",
# "validate": "bun run lint && bun run typecheck", "test": "bun test"
bun install
bun dev              # dev server (only when the user asks)
bun run lint         # ESLint
bun run typecheck    # tsc --noEmit
bun run validate     # lint + typecheck — run before saying a task is done
bunx prisma migrate dev
bunx prisma db seed
```

## Tech stack (fixed — do not swap libraries)

- Next.js (App Router) + React + TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui components in `components/ui/`
- TanStack Query (data), TanStack Form + Zod (forms)
- `vaul` for bottom sheets (Drawer), `sonner` for toasts, `framer-motion` for transitions
- `next-intl` for Arabic/English with RTL
- `nuqs` for URL state (filters, tabs), `zustand` only for small client-only UI state
- Prisma + SQLite (POC database); Next.js Route Handlers in `app/api/` as the backend
- OpenRouter (OpenAI-compatible API) for AI, called **only from the server**
- `recharts` for charts

## Hard rules

1. **Phase by phase.** Build only the phase the user asked for. When done: run `bun run validate`, then report what was built, how to test it, and what is next.
2. **Real mobile app feel.** No `<table>`, no data-grid. Lists are cards. Dialogs are bottom sheets. A bottom tab bar, sticky bottom action buttons, 44px touch targets. See `docs/dev/mobile-ux.md`.
3. **No real push notifications.** Every notification in `docs/business/notifications.md` gets a trigger button in the Notification Simulator, with a tooltip saying when the real app would send it.
4. **Secrets stay on the server.** `OPENROUTER_API_KEY` and model names live in `.env`. Never import them in client components. User API keys are encrypted before saving.
5. **AI returns strict JSON** matching the contract in `docs/business/ai-and-plans.md`. Validate with Zod, retry once, then fall back to the regex parser.
6. **No business logic in components.** Calculations (pace, projections, thresholds) live in `lib/finance/` as pure functions with unit tests.
7. **Use the existing patterns** in `docs/dev/` exactly: `queryOptions` / `mutationOptions` with `meta`, `useAppForm` + `withForm`, `ENDPOINTS` constants, the `_feature` private folders.
8. **Bilingual from day one.** No hard-coded user-facing strings; use `next-intl` keys in `messages/en.json` and `messages/ar.json`. Use logical CSS (`ms-`, `pe-`, `start-`), never `ml-` / `left-`.
9. **Money is EGP**, stored as integer piastres (`amount_piastres`), formatted with `formatEGP()` from `utils/formatters.ts`.
10. **Do not create extra docs** or install new shadcn components over customized ones unless asked.

## Definition of done (every task)

- `bun run validate` passes with no errors
- Screen checked at 390×844 (iPhone) and 360×800 (Android) in both English and Arabic
- Loading, empty and error states exist for every list and screen
- No layout jump when the keyboard opens on forms
