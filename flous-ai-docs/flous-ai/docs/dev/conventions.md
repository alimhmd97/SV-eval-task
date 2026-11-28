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

- Two locales: `en`, `ar`. Default `ar` if the browser prefers Arabic, else `en`
- Messages in `messages/en.json` and `messages/ar.json`, namespaced by feature: `home.*`, `activity.*`, `goals.form.validation.*`, `notifications.catalog.<type>.title|body|when`
- No user-facing hard-coded strings, including toasts and Zod messages
- `<html lang dir>` from the locale; logical Tailwind classes only (`ms-`, `pe-`, `start-`)

## Money and dates

- Store `amountPiastres` (integer). Convert at the edges only
- `formatEGP(piastres, locale)` → `450 EGP` / `450 ج.م`, Western digits, `tabular-nums`
- Dates stored UTC; display in `Africa/Cairo`; relative labels ("Today", "Yesterday") from `utils/dates.ts`

## Testing

- `bun test` for `lib/finance/*`, `lib/sms/*`, `lib/notifications/*` — pure functions only
- Every SMS sample in `lib/sms/samples.ts` has an expected parse result in a test

## Git

- Conventional commits: `feat(activity): swipe to delete transaction`
- One phase = one branch (`phase-1-shell`, `phase-2-logic`…)
