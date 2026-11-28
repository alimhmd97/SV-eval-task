# Data Layer

Same TanStack Query pattern as our admin dashboard: `fetcher` → `ENDPOINTS` → `queryOptions` / `mutationOptions` with `meta` → hooks in components. The backend is our own Next.js Route Handlers under `/api`.

## 1. Response shape (global types)

Every route handler returns this shape.

```ts
// lib/fetcher/api-response.d.ts
export declare global {
  type API<T = undefined> = {
    data?: T
    errors?: Record<string, string[]> // field → messages (400/422)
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

Route handler helpers:

```ts
// lib/api/respond.ts
import 'server-only'

import { NextResponse } from 'next/server'

export const ok = <T>(data: T, message?: string, statusCode = 200) =>
  NextResponse.json<API<T>>(
    { data, message, statusCode, success: true },
    { status: statusCode }
  )

export const fail = (
  statusCode: number,
  message: string,
  errors?: Record<string, string[]>
) =>
  NextResponse.json<API>(
    { errors, message, statusCode, success: false },
    { status: statusCode }
  )
```

```ts
// app/api/transactions/route.ts
import { z } from 'zod'

import { fail, ok } from '@/lib/api/respond'
import { getCurrentUser } from '@/lib/auth/current-user'
import { listTransactions } from '@/lib/repositories/transactions'

const paramsSchema = z.object({
  bucket: z.enum(['needs', 'wants', 'bills', 'savings']).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().min(1).max(50).default(20),
  tag: z.enum(['cut', 'review', 'keep']).optional()
})

export async function GET(req: Request) {
  const user = await getCurrentUser()
  const parsed = paramsSchema.safeParse(
    Object.fromEntries(new URL(req.url).searchParams)
  )
  if (!parsed.success)
    return fail(422, 'Invalid filters', parsed.error.flatten().fieldErrors)

  return ok(await listTransactions(user.id, parsed.data))
}
```

POC auth: a single demo user from the seed (`getCurrentUser()` returns it). Keep the function so real auth can replace it later.

## 2. Endpoints constant — never string literals

```ts
// query-client/endpoints.ts
export const ENDPOINTS = {
  ADVISOR: { CHAT: '/advisor/chat', TIP: '/advisor/tip' },
  BILLS: { GET_ALL: '/bills' },
  BUDGETS: {
    GET_ALL: '/budgets',
    UPDATE: (id: string) => `/budgets/${id}`
  },
  GOALS: { GET_ALL: '/goals', UPDATE: (id: string) => `/goals/${id}` },
  ME: { GET: '/me', UPDATE: '/me' },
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

## 3. Fetcher (simplified from the dashboard)

```ts
// lib/fetcher/fetcher.ts
import axios, { AxiosError, AxiosRequestConfig, Method } from 'axios'

type FetcherOptions = Omit<AxiosRequestConfig, 'data' | 'url'> & {
  body?: unknown
  method?: Method
}

const http = axios.create({ baseURL: '/api' })

export async function fetcher<T>(
  path: string,
  { body, method = 'GET', ...options }: FetcherOptions = {}
): Promise<API<T>> {
  try {
    const res = await http.request<API<T>>({
      ...options,
      data: body,
      headers: {
        'Accept-Language': document.documentElement.lang || 'en',
        ...options.headers
      },
      method,
      url: path
    })
    return res.data
  } catch (error) {
    const err = error as AxiosError<API>
    err.message = err.response?.data?.message || err.message
    throw err
  }
}
```

## 4. Register meta + query keys (type-safe)

```ts
// query-client/query.d.ts
import type { AxiosError } from 'axios'

declare module '@tanstack/react-query' {
  interface Register {
    defaultError: AxiosError<API>
    mutationMeta: {
      errorMessage?: string
      invalidatesQuery?: QueryKey[]
      successMessage?: string
      toastOnError?: boolean
      toastOnSuccess?: boolean
    }
    queryKey: QueryKey
  }
}

export type QueryKey = [
  (
    | 'advisor'
    | 'bills'
    | 'budgets'
    | 'goals'
    | 'insights'
    | 'me'
    | 'notifications'
    | 'transactions'
    | (string & {})
  ),
  ...ReadonlyArray<unknown>
]
```

Add every new resource key to this union.

## 5. Query client — toasts and invalidation from `meta`

Copy from the dashboard: `query-client/get-query-client.ts`. Keep:

- `MutationCache.onError` → `toast.error(meta.errorMessage || first field error || message)` unless `toastOnError === false`
- `MutationCache.onSuccess` → `toast.success(meta.successMessage || data.message)` unless `toastOnSuccess === false`
- `MutationCache.onSettled` → invalidate every key in `meta.invalidatesQuery` (`exact: false`; `['all']` invalidates everything)
- defaults: `staleTime: 60_000`, `gcTime: 5 * 60_000`, `refetchOnWindowFocus: false`, `refetchOnReconnect: true`
- `getQueryClient()`: `cache()` per request on the server, singleton in the browser

Mobile tweak: set `refetchOnWindowFocus: true` only for `['me']` and `['notifications']` (app comes back from background).

## 6. Resource folder: `query/transactions/`

```ts
// query/transactions/transactions-types.ts
export type TagAction = 'cut' | 'keep' | 'review'
export type TagCost = 'expensive' | 'medium' | 'normal'
export type TagNeed = 'optional' | 'urgent'
export type Bucket = 'bills' | 'needs' | 'savings' | 'wants'

export type Transaction = {
  actionTag: TagAction
  amountPiastres: number
  bucket: Bucket
  category: string
  channel: 'bank' | 'card' | 'fawry' | 'instapay' | 'wallet'
  costTag: TagCost
  direction: 'credit' | 'debit'
  id: string
  merchant: string
  needTag: TagNeed
  note: null | string
  occurredAt: string
  reason: string
}

export type TransactionsParams = {
  bucket?: Bucket
  limit?: number
  tag?: TagAction
}

export type UpdateTransactionInput = Partial<
  Pick<Transaction, 'bucket' | 'category' | 'note'>
> & { id: string }
```

```ts
// query/transactions/transactions-query.ts
import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { Transaction, TransactionsParams } from './transactions-types'

// Infinite list for the Activity card list (no pagination buttons on mobile)
export const getTransactionsInfiniteQuery = (params?: TransactionsParams) =>
  infiniteQueryOptions({
    getNextPageParam: (last) => last.data?.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      fetcher<CursorPage<Transaction>>(ENDPOINTS.TRANSACTIONS.GET_ALL, {
        params: { ...params, cursor: pageParam }
      }),
    queryKey: ['transactions', 'infinite', params]
  })

export const getTransactionByIdQuery = (id?: string) =>
  queryOptions<API<Transaction>, Error, Transaction | undefined>({
    enabled: !!id,
    queryFn: () => fetcher(ENDPOINTS.TRANSACTIONS.GET_BY_ID(id!)),
    queryKey: ['transactions', id],
    select: (res) => res.data
  })
```

```ts
// query/transactions/transactions-mutations.ts
import { mutationOptions } from '@tanstack/react-query'
import { AxiosError } from 'axios'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { UpdateTransactionInput } from './transactions-types'

export const updateTransactionMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  UpdateTransactionInput
>({
  meta: {
    // transactions change budgets, insights and the home bars
    invalidatesQuery: [['transactions'], ['budgets'], ['insights'], ['me']],
    successMessage: 'Saved'
  },
  mutationFn: ({ id, ...body }) =>
    fetcher(ENDPOINTS.TRANSACTIONS.UPDATE(id), { body, method: 'PATCH' })
})

export const deleteTransactionMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  string
>({
  meta: {
    invalidatesQuery: [['transactions'], ['budgets'], ['insights'], ['me']],
    successMessage: 'Deleted'
  },
  mutationFn: (id) =>
    fetcher(ENDPOINTS.TRANSACTIONS.DELETE(id), { method: 'DELETE' })
})
```

```ts
// query/transactions/index.ts
export * from './transactions-mutations'
export * from './transactions-query'
export * from './transactions-types'
```

Success messages in `meta` must be translated in the real build: pass a `successMessageKey` and resolve it in the MutationCache with the current locale, or toast from the component.

## 7. Using it

```tsx
// client component
const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isPending } =
  useInfiniteQuery(getTransactionsInfiniteQuery({ tag }))

const update = useMutation(updateTransactionMutationOptions)
```

Server prefetch for first paint (no spinner on open):

The `fetcher` uses a relative `/api` URL and `document`, so it only runs in the browser. On the server, prefetch by calling the repository directly under the **same query key**, wrapped in the `API` shape:

```tsx
// app/(app)/home/page.tsx
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'

import { getCurrentUser } from '@/lib/auth/current-user'
import { getMeSummary } from '@/lib/repositories/me'

import { getMeQuery } from '@/query/me'
import { getQueryClient } from '@/query-client'

import { HomeScreen } from './_home/screens/home-screen'

export default async function HomePage() {
  const queryClient = getQueryClient()
  const user = await getCurrentUser()
  await queryClient.prefetchQuery({
    ...getMeQuery(),
    queryFn: async () => ({
      data: await getMeSummary(user.id),
      statusCode: 200,
      success: true
    })
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeScreen />
    </HydrationBoundary>
  )
}
```

The client reads with `useQuery(getMeQuery())` — never pass prefetched data as props.

## 8. Optimistic updates (feel instant on mobile)

For small toggles (mark notification read, change a tag), update the cache in `onMutate` and roll back in `onError`. Lists must not jump or reload after a swipe action.

## Rules

- Always `queryOptions` / `infiniteQueryOptions` / `mutationOptions`, never inline `useQuery({ queryFn })`.
- Always `ENDPOINTS`, never string paths in components.
- Invalidate through `meta.invalidatesQuery`, never call `invalidateQueries` in components.
- Validate every route handler input with Zod and return `errors` keyed by field name so forms can show them.
