<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Flous AI — Agent Guide

Flous AI is a mobile-first web app for individuals in Egypt. It turns bank and wallet payment SMS into tagged transactions, budget alerts, savings progress and AI money advice. The first build is a **front-end-only proof of concept**: there is **no backend and no database**. Demo data is imported on the fly from `data/seed.json`, SMS are pasted, imported (JSON file) or simulated, everything is stored in the browser (`localStorage`), and notifications are simulated with buttons.

## Read before you code

Read the docs that match your task. Do not guess patterns.

| When you are… | Read |
| --- | --- |
| Starting any session | this file + `docs/business/build-plan.md` |
| Understanding the product (one page) | `docs/overview/business.md` |
| Understanding the product (full detail) | `docs/business/product-spec.md` |
| Working on AI, plans, OpenRouter | `docs/business/ai-and-plans.md` |
| Working on alerts / notifications | `docs/business/notifications.md` |
| Creating files or folders | `docs/dev/file-structure.md` |
| Building any screen or component | `docs/dev/mobile-ux.md` (mandatory) |
| Building a list of items | `docs/dev/lists-and-cards.md` |
| Building a form | `docs/dev/forms.md` |
| Fetching or saving data, demo data | `docs/dev/data-layer.md` |
| Naming, imports, formatting, i18n | `docs/dev/conventions.md` |
| Ending a task (learn from the session) | `.claude/skills/self-improve/SKILL.md` |

## Commands

**Package manager: Bun. Never use npm or npx for installs.**

```bash
bun install
bun dev              # dev server (only when the user asks)
bun run lint         # ESLint (perfectionist import/prop/object order)
bun run typecheck    # tsc --noEmit
bun run validate     # lint + typecheck — run before saying a task is done
bun test             # unit tests: lib/sms, lib/finance, lib/mock-api
bun run format       # Prettier
bun run build        # production build (catches Cache Components errors)
```

There is no database to migrate or seed. To reset: More → Settings → "Reset data" (onboarding then asks: demo data or start from scratch), or clear the site's `localStorage`.

## Tech stack (fixed — do not swap libraries)

- Next.js 16 (App Router, `cacheComponents` + `partialPrefetching`) + React 19 + TypeScript (strict)
- Tailwind CSS v4 + shadcn-style primitives in `components/ui/`
- TanStack Query (data), TanStack Form + Zod (forms)
- `vaul` for bottom sheets (Drawer), `sonner` for toasts, `framer-motion` for transitions
- `next-intl` for Arabic/English with RTL (locale from the `NEXT_LOCALE` cookie, no URL prefix)
- `nuqs` for URL state (filters, tabs), `zustand` only for small client-only UI state
- `recharts` for charts
- **Data:** `data/seed.json` + an **in-browser mock API** (`lib/mock-api/`) persisted to `localStorage`. **No Prisma, no SQLite, no `app/api/` Route Handlers** in Phases 1–2.
- OpenRouter for AI (Phase 3+), which needs a secret key → see `docs/business/ai-and-plans.md` for the one server piece allowed then.

## Hard rules

1. **Phase by phase.** Build only the phase the user asked for. When done: run `bun run validate`, then report what was built, how to test it, and what is next.
2. **Real mobile app feel on small screens, normal web UI on desktop.** Below 1024px: bottom tab bar, bottom sheets, sticky bottom action buttons, 44px touch targets. From `lg` (1024px): sidebar, centered content, sheets as side panels — same components, switched with `lg:` classes. Mobile: no `<table>`, lists are cards. Desktop: data lists (e.g. Activity) may render as a real `<table>` — mobile feels like an app, web feels like a website. See `docs/dev/mobile-ux.md`.
3. **No real push notifications.** Every notification in `docs/business/notifications.md` gets a trigger button in the Notification Simulator, with a tooltip saying when the real app would send it.
4. **No backend in the POC.** Don't add Prisma, a database, or `app/api/` routes. All data goes through `fetcher` → `lib/mock-api/router.ts`. Keep the API shapes (`API<T>`, `CursorPage<T>`, status codes, `errors` by field) so a real backend can replace the mock by changing only `lib/fetcher/fetcher.ts`.
5. **Secrets never reach the browser.** `OPENROUTER_API_KEY` and model names live in `.env` and are never imported in client code. Until the AI phase adds its proxy, AI features stay disabled or sample-only.
6. **AI returns strict JSON** matching the contract in `docs/business/ai-and-plans.md`. Validate with Zod, retry once, then fall back to the regex parser.
7. **No business logic in components.** Calculations (pace, projections, thresholds) live in `lib/finance/` as pure functions with unit tests; parsing/tagging in `lib/sms/`.
8. **Use the existing patterns** in `docs/dev/` exactly: `queryOptions` / `mutationOptions` with `meta`, `useAppForm` + `withForm`, `ENDPOINTS` constants, the `_feature` private folders.
9. **Bilingual from day one.** No hard-coded user-facing strings; use `next-intl` keys in `messages/en.json` and `messages/ar.json`. Use logical CSS (`ms-`, `pe-`, `start-`), never `ml-` / `left-`.
10. **Money is EGP**, stored as integer piastres (`amountPiastres`), formatted with `formatEGP()` from `utils/formatters.ts`.
11. **Do not create extra docs** or install new shadcn components over customized ones unless asked.
12. **Learn from the session, with approval.** At the end of a task (or when the user corrects a pattern), run the `self-improve` skill: propose doc/pattern updates, and apply them **only after the user approves**.

## Definition of done (every task)

- `bun run validate` passes with no errors (and `bun test` for logic changes)
- Screen checked at 390×844 (iPhone) and 360×800 (Android) in both English and Arabic
- Loading, empty and error states exist for every list and screen
- No layout jump when the keyboard opens on forms
- Docs still match the code (if not, propose an update via `self-improve`)
