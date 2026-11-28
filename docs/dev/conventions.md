# Conventions

Carried over from our admin dashboard so both projects read the same.

## Formatting (Prettier)

- Print width 80, single quotes, **no semicolons**, 2 spaces, **no trailing commas**
- `prettier-plugin-tailwindcss` sorts classes

## Imports (ESLint perfectionist order)

1. React, Next
2. External packages
3. `@/lib/*`
4. `@/query/*`, `@/query-client/*`
5. `@/hooks/*`
6. `@/utils/*`
7. `@/components/*`
8. `@/app/(app)/*` feature imports
9. Relative imports
10. `import type` last

Object keys and JSX props are sorted alphabetically (perfectionist), as in the dashboard examples.

## TypeScript

- `strict: true`, no `any` (use `unknown` + narrowing)
- `type` for unions and API shapes, `interface` only when extending
- Path alias `@/*` → project root
- Zod is the source of truth for request bodies; infer types with `z.infer`

## Naming

- Files and folders: kebab-case (`transaction-card.tsx`, `use-infinite-list.ts`)
- Components: PascalCase; hooks: `useX`; constants: `UPPER_SNAKE_CASE`
- Query options: `getXQuery`, `getXInfiniteQuery`; mutations: `createXMutationOptions`, `updateXMutationOptions`, `deleteXMutationOptions`
- Private feature folders: `_<feature>/`

## Components

- Server components by default; add `'use client'` only for hooks, events, browser APIs
- `cn()` from `@/utils` for class merging; `class-variance-authority` for variants
- shadcn primitives live in `components/ui/` — wrap them, don't edit them heavily

## i18n (next-intl)

- Two locales: `en`, `ar`, **no URL prefix**. Locale = `NEXT_LOCALE` cookie, else `ar` if the browser prefers Arabic, else `en` (`lib/i18n/config.ts`)
- `<html lang dir>` is set before first paint by `LOCALE_BOOT_SCRIPT` (root layout stays static under Cache Components) and kept in sync by `LocaleProviders`
- Switching language: set the cookie + `<html lang dir>`, `PATCH /me`, `router.refresh()` (see Settings)
- Messages in `messages/en.json` and `messages/ar.json`, namespaced by feature: `home.*`, `activity.*`, `goals.form.validation.*`, `notifications.catalog.<type>.title|body|when`
- No user-facing hard-coded strings, including toasts and Zod messages
- Logical Tailwind classes only (`ms-`, `pe-`, `start-`); directional icons `rtl:rotate-180`
- Stored text that must follow the language is saved as a **key + params** (tag reasons, seeded notifications) and translated on read

## Money and dates

- Store `amountPiastres` (integer). Convert at the edges only
- `formatEGP(piastres, locale)` → `450 EGP` / `450 ج.م`, Western digits, `tabular-nums`
- Dates stored UTC; display in `Africa/Cairo`; relative labels ("Today", "Yesterday") from `utils/dates.ts`

## Data (POC)

- No backend: data goes through `fetcher` → `lib/mock-api` → `localStorage`; demo data from `data/seed.json`
- Never touch `localStorage` from components; use `query/` hooks

## Testing

- `bun test` for `lib/finance/*`, `lib/sms/*`, `lib/notifications/*`, `lib/mock-api/*` — pure functions only
- `lib/mock-api/seed.test.ts` keeps `data/seed.json` honest (~60 SMS, 5 ignored, latest Talabat = Cut)
- Every SMS sample in `lib/sms/samples.ts` has an expected parse result in a test

## Git

- Conventional commits: `feat(activity): swipe to delete transaction`
- One phase = one branch (`phase-1-shell`, `phase-2-logic`…)
- Agents never commit, push or branch unless the user asks in that message
