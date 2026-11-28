import { queryOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { Bill } from './bills-types'

export const getBillsQuery = () =>
  queryOptions<API<Bill[]>, Error, Bill[]>({
    queryFn: () => fetcher(ENDPOINTS.BILLS.GET_ALL),
    queryKey: ['bills'],
    select: (res) => res.data ?? []
  })

/** Detected recurring payments waiting for "Add as bill" / "Not a bill". */
export const getBillSuggestionsQuery = () =>
  queryOptions<API<Bill[]>, Error, Bill[]>({
    queryFn: () => fetcher(ENDPOINTS.BILLS.SUGGESTIONS),
    queryKey: ['bills', 'suggestions'],
    select: (res) => res.data ?? []
  })
