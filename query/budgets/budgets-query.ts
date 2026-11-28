import { queryOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { Budget } from './budgets-types'

export const getBudgetsQuery = () =>
  queryOptions<API<Budget[]>, Error, Budget[]>({
    queryFn: () => fetcher(ENDPOINTS.BUDGETS.GET_ALL),
    queryKey: ['budgets'],
    select: (res) => res.data ?? []
  })
