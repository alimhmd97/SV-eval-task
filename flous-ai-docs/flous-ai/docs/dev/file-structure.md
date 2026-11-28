# File Structure

Same layout rules as our admin-dashboard projects: shared code at the root, feature code in a private `_feature/` folder next to its route. Data access lives in `query/<resource>/`.

## Root

```
flous-ai/
├── AGENTS.md / CLAUDE.md
├── docs/
├── app/
│   ├── layout.tsx                 # html lang/dir, fonts, RootProviders
│   ├── (onboarding)/onboarding/   # full-screen, no tab bar
│   ├── (app)/                     # everything with the app shell
│   │   ├── layout.tsx             # AppShell: top bar + bottom tabs
│   │   ├── home/
│   │   ├── activity/
│   │   ├── insights/
│   │   ├── goals/
│   │   ├── advisor/               # full-screen chat (no tab bar)
│   │   └── more/
│   │       ├── settings/
│   │       ├── plans/
│   │       └── notifications-simulator/
│   └── api/                       # Route Handlers = our backend
│       ├── sms/parse/route.ts
│       ├── transactions/route.ts
│       ├── transactions/[id]/route.ts
│       ├── budgets/route.ts
│       ├── goals/route.ts
│       ├── bills/route.ts
│       ├── notifications/route.ts
│       ├── advisor/chat/route.ts
│       └── me/route.ts
├── components/
│   ├── ui/                        # shadcn primitives (don't overwrite customized ones)
│   ├── shell/                     # app-bar, bottom-tabs, fab, page-transition, safe-area
│   ├── form/                      # useAppForm + field components (see forms.md)
│   ├── list/                      # card-list, list-skeleton, empty-state, swipe-row
│   ├── sheets/                    # bottom-sheet wrappers (vaul)
│   ├── money/                     # amount, progress-bar, tag-chip
│   └── notifications/             # banner, inbox
├── query/                         # one folder per resource (see data-layer.md)
│   ├── transactions/
│   │   ├── index.ts
│   │   ├── transactions-query.ts
│   │   ├── transactions-mutations.ts
│   │   └── transactions-types.ts
│   ├── budgets/ goals/ bills/ notifications/ me/ advisor/ sms/
├── query-client/
│   ├── endpoints.ts               # ENDPOINTS constant
│   ├── get-query-client.ts        # QueryClient + MutationCache meta handling
│   └── query.d.ts                 # Register: meta + QueryKey union
├── lib/
│   ├── api/                       # respond.ts (ok/fail helpers for route handlers)
│   ├── auth/                      # current-user.ts (POC: demo user from seed)
│   ├── repositories/              # server-only Prisma queries per resource
│   ├── fetcher/                   # fetcher.ts, api-response.d.ts
│   ├── finance/                   # pure money logic + *.test.ts
│   ├── sms/                       # regex-parser.ts, rule-tagger.ts, samples.ts
│   ├── ai/                        # server-only: openrouter.ts, router.ts, prompts.ts, schemas.ts
│   ├── notifications/             # catalog.ts, build.ts
│   ├── crypto/                    # encrypt-key.ts (server-only)
│   ├── db.ts                      # Prisma client singleton
│   └── providers/                 # providers-root, query-client, direction, theme, toaster
├── hooks/                         # use-is-mobile, use-safe-area, use-infinite-list…
├── utils/                         # cn, formatters (formatEGP), dates
├── stores/                        # zustand: banner-store, ui-store
├── messages/ en.json ar.json      # next-intl, namespaced by feature
├── prisma/ schema.prisma seed.ts
└── types/                         # enums.ts, global.ts
```

## Feature folder

Each route keeps its private pieces in `_<feature>/`. Pages stay thin.

```
app/(app)/activity/
├── page.tsx                       # server: metadata + <ActivityScreen/>
├── [id]/page.tsx                  # optional deep link → opens detail sheet
└── _activity/
    ├── screens/activity-screen.tsx    # client: composes the screen
    ├── components/
    │   ├── transaction-card.tsx
    │   ├── transaction-detail-sheet.tsx
    │   └── activity-filters-sheet.tsx
    ├── forms/
    │   ├── edit-transaction-form.tsx  # useAppForm + mutation
    │   └── transaction-fields.tsx     # withForm field group
    ├── form-options/
    │   └── transaction-form-options.ts # zod schema + defaults + formOptions()
    └── hooks/
        └── use-activity-filters.ts    # nuqs URL state
```

## Rules

- `page.tsx` is a server component: `generateMetadata` + render one `*-screen.tsx`.
- Anything used by 2+ features moves up to `components/`, `hooks/` or `lib/`.
- No `fetch` or `axios` in components — only hooks from `query/`.
- `lib/ai`, `lib/crypto`, `lib/db.ts` start with `import 'server-only'`.
- File names are kebab-case: `transaction-card.tsx`, `use-activity-filters.ts`.
