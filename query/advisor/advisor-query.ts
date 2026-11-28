import { queryOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { ChatHistory, MonthSummaryAdvice, Tip } from './advisor-types'

export const getTipQuery = () =>
  queryOptions<API<Tip>, Error, Tip | undefined>({
    queryFn: () => fetcher(ENDPOINTS.ADVISOR.TIP),
    queryKey: ['advisor', 'tip'],
    select: (res) => res.data,
    staleTime: 10 * 60_000
  })

export const getMonthSummaryQuery = (range: 'last' | 'this') =>
  queryOptions<API<MonthSummaryAdvice>, Error, MonthSummaryAdvice | undefined>(
    {
      queryFn: () => fetcher(ENDPOINTS.ADVISOR.SUMMARY, { params: { range } }),
      queryKey: ['advisor', 'summary', range],
      select: (res) => res.data,
      staleTime: 10 * 60_000
    }
  )

export const getChatHistoryQuery = () =>
  queryOptions<API<ChatHistory>, Error, ChatHistory | undefined>({
    queryFn: () => fetcher(ENDPOINTS.ADVISOR.CHAT),
    queryKey: ['advisor', 'chat'],
    select: (res) => res.data
  })
