import { queryOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { Goal } from './goals-types'

export const getGoalsQuery = () =>
  queryOptions<API<Goal[]>, Error, Goal[]>({
    queryFn: () => fetcher(ENDPOINTS.GOALS.GET_ALL),
    queryKey: ['goals'],
    select: (res) => res.data ?? []
  })
