import { queryOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { HomeSummary, Me } from './me-types'

export const getMeQuery = () =>
  queryOptions<API<Me>, Error, Me | undefined>({
    queryFn: () => fetcher(ENDPOINTS.ME.GET),
    queryKey: ['me'],
    refetchOnWindowFocus: true, // app comes back from background
    select: (res) => res.data
  })

export const getHomeSummaryQuery = () =>
  queryOptions<API<HomeSummary>, Error, HomeSummary | undefined>({
    queryFn: () => fetcher(ENDPOINTS.ME.SUMMARY),
    queryKey: ['me', 'summary'],
    select: (res) => res.data
  })
