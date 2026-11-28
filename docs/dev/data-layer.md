# Data Layer

Same TanStack Query pattern as our admin dashboard: `fetcher` → `ENDPOINTS` → `queryOptions` / `mutationOptions` with `meta` → hooks in components.

**The POC has no backend.** `fetcher` does not call the network: it hands the request to an **in-browser mock API** (`lib/mock-api/`) that reads and writes `localStorage`. The mock API speaks exactly the shapes a real API would (`API<T>`, `CursorPage<T>`, status codes, Zod `errors` keyed by field), so screens, queries, toasts and form errors are written as if a server existed. A real backend later = change `lib/fetcher/fetcher.ts` only.

```
component → useQuery(getXQuery()) → fetcher(ENDPOINTS.X) → lib/mock-api/router.ts
          → handler (Zod validate → read/write state) → localStorage
first load: data/seed.json → lib/sms parser + tagger → localStorage
```

Do **not** add Prisma, a database, or `app/api/` routes (see AGENTS.md rule 4). The only planned server piece is the Phase 3 AI proxy (`docs/business/ai-and-plans.md`).

## 1. Response shape (global types)

```ts
// lib/fetcher/api-response.d.ts
export declare global {
  type API<T = undefined> = {
    data?: T
    errors?: Record<string, string[]> // field → messages (422)
    message?: string
    statusCode: number
    success: boolean
  }

  type CursorPage<T> = {
    items: T[]
    nextCursor: null | string
  }
}
```

## 2. Demo data — `data/seed.json`

Imported on first load (no database, no seed command). Dates are **relative to today** so the demo never goes stale:

```json
{
  "user": { "name": "Sara", "mode": "detailed", "monthlyBudgetEgp": 16000 },
  "sms": {
    "monthly": [{ "template": "cibSalary", "dayOfMonth": 1, "time": "09:05" }],
    "daily": [{ "template": "cibTalabat", "daysAgo": 0, "time": "19:10", "amount": 450 }],
    "noise": [{ "sender": "CIB", "body": "Your OTP is 482913…", "daysAgo": 2, "time": "12:00" }]
  },
  "budgetsEgp": { "food_delivery": 2000 },
  "goal": { "name": "Emergency fund", "targetEgp": 30000, "savedEgp": 12000, "targetInDays": 240 },
  "bills": [{ "merchant": "WE Internet", "category": "internet", "dayOfMonth": 12, "usualEgp": 550 }],
  "notifications": [{ "type": "budget_80", "params": { "category": "food_delivery" }, "hoursAgo": 48 }]
}
```

- `template` ids live in `lib/sms/templates.ts`; amounts without `amount` come from a seeded RNG (same story every reset).
- `lib/mock-api/seed.ts` builds the state; SMS go through the **same** `ingestSms` (parser + tagger) as pasted SMS.
- Users can also import their own JSON file from the Add SMS sheet: `[{ "sender", "body", "receivedAt"? }]` . "Download a sample file" in the same sheet builds one on the fly (`lib/sms/sample-file.ts`): 10 messages from the last month up to now — 8 payments, 2 non-transactions — so imported rows show at the top of Activity.
- Reset: `ENDPOINTS.DEMO.RESET` with `{ data: "demo" | "empty" }` (Settings → "Reset data"; the first onboarding step picks demo data or an empty start via `buildEmptyState`). Plan and API key are kept. Bump `STATE_VERSION` in `seed.ts` when the stored shape changes, so old browsers reseed.

## 3. Mock API — `lib/mock-api/`

| File | Role |
| --- | --- |
| `types.ts` | stored records (`DemoState`): user, sms, transactions, budgets, goals, bills, notifications |
| `seed.ts` | `data/seed.json` → `DemoState` |
| `store.ts` | `getState` / `saveState` / `resetState` over `localStorage` (memory fallback) |
| `ingest.ts` | raw SMS → SMS + transaction records (regex parser + rule tagger) |
| `router.ts` | route table: `{ method, pattern, handler }` → `API<T>` |
| `handlers/read-models.ts` | records → DTOs (`toTransaction`, `homeSummary`, `insights`, …) |
| `handlers/aggregates.ts` | sums / grouping helpers |
| `respond.ts` | `ok`, `fail`, `fieldErrors` |
| `translator.ts` | `next-intl` `createTranslator` for validation messages and tag reasons |

A route handler, the mock way:

```ts
// lib/mock-api/router.ts
{
  handler: ({ body, match, state, t }) => {
    const parsed = z
      .object({ monthlyLimitPiastres: z.number().int().positive({
        message: t('goals.budgetForm.validation.amountRequired')
      }) })
      .safeParse(body)
    if (!parsed.success)
      return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
    const budget = state.budgets.find((b) => b.id === match[1])
    if (!budget) return fail(404, t('errors.notFound'))
    budget.monthlyLimitPiastres = parsed.data.monthlyLimitPiastres
    return ok(undefined)
  },
  method: 'PATCH',
  pattern: /^\/budgets\/([^/]+)$/
}
```

Rules for handlers:

- Validate every input with Zod; messages come from `t(...)` so they're bilingual.
- Return `errors` keyed by the **API** field name; forms map them back (`apiFormValidation(fn, formApi, fieldMap)`).
- Non-GET success → state is saved automatically by `mockRequest`.
- Business logic stays in `lib/finance/` and `lib/sms/` — handlers only orchestrate.
- The demo user is always `state.user` (no auth in the POC).

## 4. Endpoints constant — never string literals

```ts
// query-client/endpoints.ts
export const ENDPOINTS = {
  ADVISOR: { CHAT: '/advisor/chat', TIP: '/advisor/tip' },
  BILLS: { GET_ALL: '/bills' },
  BUDGETS: { GET_ALL: '/budgets', UPDATE: (id: string) => `/budgets/${id}` },
  DEMO: { RESET: '/demo/reset' },
  GOALS: {
    CREATE: '/goals',
    GET_ALL: '/goals',
    UPDATE: (id: string) => `/goals/${id}`
  },
  INSIGHTS: { GET: '/insights' },
  ME: { GET: '/me', SUMMARY: '/me/summary', UPDATE: '/me' },
  NOTIFICATIONS: {
    CREATE: '/notifications',
    GET_ALL: '/notifications',
    MARK_READ: (id: string) => `/notifications/${id}/read`
  },
  SMS: { PARSE: '/sms/parse' },
  TRANSACTIONS: {
    DELETE: (id: string) => `/transactions/${id}`,
    GET_ALL: '/transactions',
    GET_BY_ID: (id: string) => `/transactions/${id}`,
    UPDATE: (id: string) => `/transactions/${id}`
  }
} as const
```

Every endpoint used by a query must exist in `lib/mock-api/router.ts` (404 otherwise).

## 5. Fetcher

```ts
// lib/fetcher/fetcher.ts (simplified)
export async function fetcher<T>(path: string, { body, method = 'GET', params } = {}) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en'
  await delay(180) // so skeletons/spinners are visible in the demo
  const res = roundTripJson(mockRequest({ body, locale, method, params, path }))
  if (!res.success) throw new AxiosError(res.message, …, { data: res, status: res.statusCode })
  return res
}
```

- Errors are thrown as `AxiosError` with `response.data: API`, so the MutationCache and `apiFormValidation` work as with a real server.
- Responses are JSON round-tripped: no shared references between the store and the query cache.
- Browser only (uses `document` / `localStorage`). Pages don't prefetch on the server; screens show skeletons for the first ~200 ms.

## 6. Register meta + query keys (type-safe)

```ts
// query-client/query.d.ts
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: AxiosError<API>
    mutationMeta: {
      errorMessage?: string
      errorMessageKey?: string // next-intl key, translated in the MutationCache
      invalidatesQuery?: QueryKey[]
      successMessage?: string
      successMessageKey?: string // next-intl key, translated in the MutationCache
      toastOnError?: boolean
      toastOnSuccess?: boolean
    }
    queryKey: QueryKey
  }
}
```

Add every new resource key to the `QueryKey` union.

## 7. Query client — toasts and invalidation from `meta`

`query-client/get-query-client.ts`:

- `MutationCache.onError` → `toast.error(meta.errorMessage || t(meta.errorMessageKey) || first field error || message)` unless `toastOnError === false`
- `MutationCache.onSuccess` → `toast.success(meta.successMessage || t(meta.successMessageKey) || data.message)` unless `toastOnSuccess === false`
- `MutationCache.onSettled` → invalidate every key in `meta.invalidatesQuery` (`exact: false`; `['all']` invalidates everything)
- Toast keys are translated through `query-client/toast-translator.ts`, registered by `LocaleProviders` inside the `next-intl` provider.
- defaults: `staleTime: 60_000`, `gcTime: 5 * 60_000`, `refetchOnWindowFocus: false`, `refetchOnReconnect: true`; `['me']` and `['notifications']` refetch on focus.

**Overriding meta:** spread the original so invalidation is kept:

```ts
useMutation({
  ...updateMeMutationOptions,
  meta: { ...updateMeMutationOptions.meta, toastOnSuccess: false }
})
```

## 8. Resource folder: `query/<resource>/`

`<resource>-types.ts`, `<resource>-query.ts`, `<resource>-mutations.ts`, `index.ts` (barrel). Example:

```ts
// query/transactions/transactions-query.ts
export const getTransactionsInfiniteQuery = (params?: TransactionsParams) =>
  infiniteQueryOptions({
    getNextPageParam: (last: API<CursorPage<Transaction>>) =>
      last.data?.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      fetcher<CursorPage<Transaction>>(ENDPOINTS.TRANSACTIONS.GET_ALL, {
        params: { ...params, cursor: pageParam }
      }),
    queryKey: ['transactions', 'infinite', params]
  })

// query/transactions/transactions-mutations.ts
export const deleteTransactionMutationOptions = mutationOptions<API, AxiosError<API>, string>({
  meta: {
    invalidatesQuery: [['transactions'], ['budgets'], ['insights'], ['me']],
    successMessageKey: 'toasts.deleted'
  },
  mutationFn: (id) => fetcher(ENDPOINTS.TRANSACTIONS.DELETE(id), { method: 'DELETE' })
})
```

## 9. Optimistic updates (feel instant on mobile)

For small toggles (mode switch, mark notification read, change a tag), update the cache in `onMutate` and roll back in `onError` (see `updateMeMutationOptions`). Lists must not jump or reload after a swipe action.

## Rules

- Always `queryOptions` / `infiniteQueryOptions` / `mutationOptions`, never inline `useQuery({ queryFn })`.
- Always `ENDPOINTS`, never string paths in components.
- Invalidate through `meta.invalidatesQuery`, never call `invalidateQueries` in components.
- Never read `localStorage` / the store directly in components — go through queries. Only exception: route guards (`isOnboarded()` in `AppShell` / `StartRedirect`).
- Validate every mock handler input with Zod and return `errors` keyed by field name.
