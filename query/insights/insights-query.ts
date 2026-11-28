import { queryOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { Insights, InsightsRange } from './insights-types'

export const getInsightsQuery = (range: InsightsRange = 'this') =>
  queryOptions<API<Insights>, Error, Insights | undefined>({
    queryFn: () => fetcher(ENDPOINTS.INSIGHTS.GET, { params: { range } }),
    queryKey: ['insights', range],
    select: (res) => res.data
  })
