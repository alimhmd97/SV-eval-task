'use client'

import {
  Bell,
  CalendarClock,
  PiggyBank,
  ReceiptText,
  TriangleAlert
} from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import type { NotificationItem } from '@/query/notifications'

import { cn, dayLabel, formatEGP, formatTime } from '@/utils'

const ICONS: Record<string, typeof Bell> = {
  bill_due_3d: CalendarClock,
  budget_80: TriangleAlert,
  goal_progress: PiggyBank,
  sms_captured: ReceiptText
}

const MONEY_KEYS = new Set(['amount', 'limit', 'saved', 'spent', 'target'])

/** Notification text from catalog keys + params, so it follows the language. */
function useNotificationText(n: NotificationItem) {
  const t = useTranslations('notifications.catalog')
  const tAll = useTranslations()
  const locale = useLocale()
  const key = n.type as
    'bill_due_3d' | 'budget_80' | 'goal_progress' | 'sms_captured'

  if (!n.params || !t.has(`${key}.title`))
    return { body: n.body, title: n.title }

  const values: Record<string, number | string> = {}
  for (const [k, v] of Object.entries(n.params)) {
    if (MONEY_KEYS.has(k) && typeof v === 'number')
      values[k] = formatEGP(v, locale)
    else if (k === 'category') values[k] = tAll(`categories.${v}` as never)
    else if (k === 'tag') values[k] = tAll(`tags.action.${v}` as never)
    else values[k] = v
  }
  return {
    body: t(`${key}.body`, values as never),
    title: t(`${key}.title`, values as never)
  }
}

export function NotificationCard({
  notification
}: {
  notification: NotificationItem
}) {
  const locale = useLocale()
  const tc = useTranslations('common')
  const { body, title } = useNotificationText(notification)
  const Icon = ICONS[notification.type] ?? Bell
  const unread = !notification.readAt

  return (
    <div className="flex items-start gap-3 rounded-2xl border bg-card p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <Icon className="size-5" />
      </span>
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
    </div>
  )
}
