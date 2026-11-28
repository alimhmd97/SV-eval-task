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
