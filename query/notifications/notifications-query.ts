import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { NotificationItem } from './notifications-types'

/** Inbox: infinite card list, newest first. */
export const getNotificationsInfiniteQuery = () =>
  infiniteQueryOptions({
    getNextPageParam: (last: API<CursorPage<NotificationItem>>) =>
      last.data?.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      fetcher<CursorPage<NotificationItem>>(ENDPOINTS.NOTIFICATIONS.GET_ALL, {
        params: { cursor: pageParam }
      }),
    queryKey: ['notifications', 'infinite'],
    refetchOnWindowFocus: true // app comes back from background
  })

/** Unread badge on the bell. */
export const getUnreadCountQuery = () =>
  queryOptions<API<{ count: number }>, Error, number>({
    queryFn: () => fetcher(ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT),
    queryKey: ['notifications', 'unread'],
    refetchOnWindowFocus: true,
    select: (res) => res.data?.count ?? 0
  })
