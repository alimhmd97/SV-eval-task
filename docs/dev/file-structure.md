# File Structure

Same layout rules as our admin-dashboard projects: shared code at the root, feature code in a private `_feature/` folder next to its route. Data access lives in `query/<resource>/`. **Front-end only:** no `prisma/`, no `app/api/`, no server repositories.

## Root

```
flous/
├── AGENTS.md / CLAUDE.md
├── docs/
│   ├── business/                  # product: spec, build plan, AI, notifications
│   ├── dev/                       # code patterns
│   └── overview/                  # short reads for people: business summary, how the docs work
├── .claude/skills/self-improve/   # learn from sessions → propose doc updates
├── data/
│   └── seed.json                  # demo data, imported on first load
├── app/
│   ├── layout.tsx                 # html (lang/dir boot script), fonts, RootProviders, <Suspense> + IntlProvider
│   ├── page.tsx                   # "/" → onboarding or home (client redirect)
│   ├── manifest.ts, icon.svg
│   ├── (onboarding)/onboarding/   # full-screen, no tab bar
│   └── (app)/                     # everything with the app shell
│       ├── layout.tsx             # AppShell: phone frame + bottom tabs + Add SMS sheet
│       ├── loading.tsx, error.tsx
│       ├── home/
│       ├── activity/
│       ├── insights/
│       ├── goals/
│       ├── advisor/               # full-screen chat (no tab bar)
│       └── more/
│           ├── settings/
│           ├── plans/
│           └── notifications-simulator/   # Phase 2
├── components/
│   ├── ui/                        # shadcn-style primitives (don't overwrite customized ones)
│   ├── shell/                     # app-frame, app-shell, side-nav (desktop), bottom-tabs (mobile), nav-items, app-bar, screen, fab, phone-frame (onboarding), splash, offline-banner
│   ├── form/                      # useAppForm + field components (see forms.md)
│   ├── list/                      # card-list, list-skeleton, empty-state, list-error, swipe-row, pull-to-refresh, section-title, list-row
│   ├── sheets/                    # bottom-sheet, confirm-sheet, option-sheet, add-sms/
│   ├── money/                     # amount, progress-bar, tag-chip, category-icon, bill-card, budget-card, daily-bars
│   └── notifications/             # notification-card (banner, inbox in Phase 2)
├── query/                         # one folder per resource (see data-layer.md)
│   ├── transactions/ me/ budgets/ goals/ bills/ notifications/ insights/ sms/ demo/
├── query-client/
│   ├── endpoints.ts               # ENDPOINTS constant
│   ├── get-query-client.ts        # QueryClient + MutationCache meta handling
│   ├── toast-translator.ts        # i18n for meta toast keys
│   └── query.d.ts                 # Register: meta + QueryKey union
├── lib/
│   ├── mock-api/                  # the POC "backend" in the browser (see data-layer.md)
│   ├── fetcher/                   # fetcher.ts (→ mock-api), api-response.d.ts
│   ├── finance/                   # pure money logic + *.test.ts
│   ├── sms/                       # regex-parser, rule-tagger, merchants, templates, samples, process + tests
│   ├── i18n/                      # config.ts (locales, cookie, boot script), request.ts, messages.ts
│   ├── notifications/             # catalog.ts, build.ts (Phase 2)
│   ├── ai/                        # Phase 3 (server-only parts behind the AI proxy)
│   └── providers/                 # providers-root, intl-provider, locale-providers
├── hooks/                         # use-mode, use-infinite-list, use-close-on-hide, use-online, use-haptic, use-is-desktop
├── utils/                         # cn, formatters (formatEGP), dates (Cairo time)
├── stores/                        # zustand: ui-store (banner-store in Phase 2)
├── messages/ en.json ar.json      # next-intl, namespaced by feature
├── public/                        # icons
└── types/                         # enums.ts
```

## Feature folder

Each route keeps its private pieces in `_<feature>/`. Pages stay thin.

```
app/(app)/activity/
├── page.tsx                       # server: generateMetadata + <ActivityScreen/>
└── _activity/
    ├── screens/activity-screen.tsx    # client: composes the screen
    ├── components/
    │   ├── transaction-card.tsx
    │   ├── transaction-detail-sheet.tsx
    │   ├── activity-filter-chips.tsx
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

- `page.tsx` is a server component: `generateMetadata` (translated title) + render one `*-screen.tsx`. No data fetching on the server (data lives in the browser).
- Anything used by 2+ features moves up to `components/`, `hooks/` or `lib/`.
- Cross-feature import inside one route tree uses the `@/app/...` alias (e.g. Settings uses `@/app/(app)/more/_more/components/mode-toggle`).
- No `fetch` or `axios` in components — only hooks from `query/`.
- No Prisma, database or `app/api/` routes (AGENTS.md rule 4).
- File names are kebab-case: `transaction-card.tsx`, `use-activity-filters.ts`.
