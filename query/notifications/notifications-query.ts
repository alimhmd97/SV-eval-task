import { queryOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { NotificationItem } from './notifications-types'

export const getNotificationsQuery = (limit = 20) =>
  queryOptions<API<NotificationItem[]>, Error, NotificationItem[]>({
    queryFn: () =>
      fetcher(ENDPOINTS.NOTIFICATIONS.GET_ALL, { params: { limit } }),
    queryKey: ['notifications', { limit }],
    refetchOnWindowFocus: true, // app comes back from background
    select: (res) => res.data ?? []
  })
