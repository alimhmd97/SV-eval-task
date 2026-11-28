import {
  infiniteQueryOptions,
  keepPreviousData,
  queryOptions
} from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type {
  Transaction,
  TransactionDetail,
  TransactionsParams
} from './transactions-types'

// Infinite list for the Activity card list (no pagination buttons on mobile)
export const getTransactionsInfiniteQuery = (params?: TransactionsParams) =>
  infiniteQueryOptions({
    getNextPageParam: (last: API<CursorPage<Transaction>>) =>
      last.data?.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
    // Keep the current list while a new filter / search loads (no skeleton flash)
    placeholderData: keepPreviousData,
    queryFn: ({ pageParam }) =>
      fetcher<CursorPage<Transaction>>(ENDPOINTS.TRANSACTIONS.GET_ALL, {
        params: { ...params, cursor: pageParam }
      }),
    queryKey: ['transactions', 'infinite', params]
  })

export const getTransactionByIdQuery = (id?: string) =>
  queryOptions<API<TransactionDetail>, Error, TransactionDetail | undefined>({
    enabled: !!id,
    queryFn: () => fetcher(ENDPOINTS.TRANSACTIONS.GET_BY_ID(id!)),
    queryKey: ['transactions', id],
    select: (res) => res.data
  })
