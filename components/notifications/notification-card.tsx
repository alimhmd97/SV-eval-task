'use client'

import { useLocale, useTranslations } from 'next-intl'

import type { NotificationItem } from '@/query/notifications'

import { cn, dayLabel, formatTime } from '@/utils'

import { NotificationIcon } from './notification-icon'
import { useNotificationText } from './use-notification-text'

/** Icon, title, body (2 lines), relative time, unread dot. */
export function NotificationCard({
  notification,
  onOpen
}: {
  notification: NotificationItem
  onOpen?: (n: NotificationItem) => void
}) {
  const locale = useLocale()
  const tc = useTranslations('common')
  const { body, title } = useNotificationText(notification)
  const unread = !notification.readAt

  const content = (
    <>
      <NotificationIcon type={notification.type} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p
            className={cn(
              'truncate text-[15px]',
              unread ? 'font-semibold' : 'font-medium'
            )}
          >
            {title}
          </p>
          <span className="shrink-0 text-[12px] text-muted-foreground">
            {dayLabel(notification.createdAt, locale, {
              today: formatTime(notification.createdAt, locale),
              yesterday: tc('yesterday')
            })}
          </span>
        </div>
        <p className="line-clamp-2 text-[13px] text-muted-foreground">{body}</p>
      </div>
      {unread && (
        <span
          aria-hidden
          className="mt-2 size-2 shrink-0 rounded-full bg-primary"
        />
      )}
    </>
  )
  const className =
    'flex w-full items-start gap-3 rounded-2xl border bg-card p-4 text-start'

  return onOpen ? (
    <button
      className={cn(
        className,
        'transition hover:bg-muted/60 active:scale-[0.98] active:bg-muted'
      )}
      onClick={() => onOpen(notification)}
      type="button"
    >
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  )
}
