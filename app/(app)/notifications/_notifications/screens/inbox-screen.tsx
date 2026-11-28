'use client'

import { useMutation } from '@tanstack/react-query'
import { BellOff, CheckCheck, MailOpen } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import {
  getNotificationsInfiniteQuery,
  markAllNotificationsReadMutationOptions,
  markNotificationReadMutationOptions,
  type NotificationItem
} from '@/query/notifications'

import { useInfiniteList } from '@/hooks/use-infinite-list'

import { dayLabel } from '@/utils'

import { CardList } from '@/components/list/card-list'
import { PullToRefresh } from '@/components/list/pull-to-refresh'
import { SwipeRow } from '@/components/list/swipe-row'
import { NotificationCard } from '@/components/notifications/notification-card'
import { useOpenNotification } from '@/components/notifications/use-open-notification'
import { Screen } from '@/components/shell/screen'

/** Inbox: every notification the app "pushed", swipe to mark read. */
export function InboxScreen() {
  const t = useTranslations('notifications.inbox')
  const tc = useTranslations('common')
  const locale = useLocale()
  const list = useInfiniteList<NotificationItem>(
    getNotificationsInfiniteQuery()
  )
  const markRead = useMutation(markNotificationReadMutationOptions)
  const markAll = useMutation(markAllNotificationsReadMutationOptions)
  const open = useOpenNotification()
  const hasUnread = list.items.some((n) => !n.readAt)

  return (
    <Screen
      actions={
        hasUnread && (
          <button
            aria-label={t('markAll')}
            className="flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-primary transition hover:bg-muted active:bg-muted"
            disabled={markAll.isPending}
            onClick={() => markAll.mutate()}
            type="button"
          >
            <CheckCheck className="size-5" />
            <span className="hidden sm:inline">{t('markAll')}</span>
          </button>
        )
      }
      backHref="/home"
      title={t('title')}
      transition="push"
    >
      <PullToRefresh onRefresh={list.refetch}>
        <div className="pt-1">
          <CardList
            empty={{ icon: <BellOff />, text: t('empty') }}
            error={list.error}
            groupBy={(n) =>
              dayLabel(n.createdAt, locale, {
                today: tc('today'),
                yesterday: tc('yesterday')
              })
            }
            isFetchingNextPage={list.isFetchingNextPage}
            isPending={list.isPending}
            items={list.items}
            keyOf={(n) => n.id}
            onRetry={list.refetch}
            renderItem={(n) =>
              n.readAt ? (
                <NotificationCard notification={n} onOpen={open} />
              ) : (
                <SwipeRow
                  endActions={[
                    {
                      icon: <MailOpen className="size-5" />,
                      label: t('markRead'),
                      onAction: () => markRead.mutate(n.id),
                      tone: 'neutral'
                    }
                  ]}
                  onLongPress={() => markRead.mutate(n.id)}
                >
                  <NotificationCard notification={n} onOpen={open} />
                </SwipeRow>
              )
            }
            sentinelRef={list.sentinelRef}
          />
        </div>
      </PullToRefresh>
    </Screen>
  )
}
