import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'
import type { NotificationType } from '@/lib/notifications/catalog'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { NotificationItem } from './notifications-types'
import type { AxiosError } from 'axios'

/** Notification Simulator → built from current data, saved to the inbox. */
export const createNotificationMutationOptions = mutationOptions<
  API<NotificationItem>,
  AxiosError<API>,
  NotificationType
>({
  meta: {
    invalidatesQuery: [['notifications'], ['me', 'summary']],
    toastOnSuccess: false // the banner is the feedback
  },
  mutationFn: (type) =>
    fetcher(ENDPOINTS.NOTIFICATIONS.CREATE, { body: { type }, method: 'POST' })
})

type InboxPages = {
  pageParams: unknown[]
  pages: API<CursorPage<NotificationItem>>[]
}
type Context = {
  previous?: InboxPages
  previousCount?: API<{ count: number }>
}

const markInCache = (
  data: InboxPages | undefined,
  match: (n: NotificationItem) => boolean
): InboxPages | undefined =>
  data && {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      data: page.data && {
        ...page.data,
        items: page.data.items.map((n) =>
          match(n) && !n.readAt
            ? { ...n, readAt: new Date().toISOString() }
            : n
        )
      }
    }))
  }

/** Optimistic: swipe-to-read must not make the list jump. */
export const markNotificationReadMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  string,
  Context
>({
  meta: {
    invalidatesQuery: [['notifications'], ['me', 'summary']],
    toastOnSuccess: false
  },
  mutationFn: (id) =>
    fetcher(ENDPOINTS.NOTIFICATIONS.MARK_READ(id), { method: 'PATCH' }),
  onError: (_e, _id, ctx, { client }) => {
    if (ctx?.previous)
      client.setQueryData(['notifications', 'infinite'], ctx.previous)
    if (ctx?.previousCount)
      client.setQueryData(['notifications', 'unread'], ctx.previousCount)
  },
  onMutate: async (id, { client }) => {
    await client.cancelQueries({ queryKey: ['notifications'] })
    const previous = client.getQueryData<InboxPages>([
      'notifications',
      'infinite'
    ])
    const previousCount = client.getQueryData<API<{ count: number }>>([
      'notifications',
      'unread'
    ])
    const wasUnread = previous?.pages.some((p) =>
      p.data?.items.some((n) => n.id === id && !n.readAt)
    )
    client.setQueryData(
      ['notifications', 'infinite'],
      markInCache(previous, (n) => n.id === id)
    )
    if (previousCount?.data && wasUnread)
      client.setQueryData(['notifications', 'unread'], {
        ...previousCount,
        data: { count: Math.max(0, previousCount.data.count - 1) }
      })
    return { previous, previousCount }
  }
})

export const markAllNotificationsReadMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  void,
  Context
>({
  meta: {
    invalidatesQuery: [['notifications'], ['me', 'summary']],
    successMessageKey: 'toasts.allRead'
  },
  mutationFn: () =>
    fetcher(ENDPOINTS.NOTIFICATIONS.READ_ALL, { method: 'POST' }),
  onError: (_e, _v, ctx, { client }) => {
    if (ctx?.previous)
      client.setQueryData(['notifications', 'infinite'], ctx.previous)
  },
  onMutate: async (_v, { client }) => {
    await client.cancelQueries({ queryKey: ['notifications'] })
    const previous = client.getQueryData<InboxPages>([
      'notifications',
      'infinite'
    ])
    client.setQueryData(
      ['notifications', 'infinite'],
      markInCache(previous, () => true)
    )
    return { previous }
  }
})
