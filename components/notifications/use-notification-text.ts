'use client'

import { useLocale, useTranslations } from 'next-intl'

import {
  isNotificationType,
  NOTIFICATION_MONEY_PARAMS
} from '@/lib/notifications/catalog'

import type { NotificationItem } from '@/query/notifications'

import { formatDate, formatEGP, formatMonth } from '@/utils'

/** Notification text from catalog keys + params, so it follows the language. */
export function useNotificationText(n: NotificationItem) {
  const t = useTranslations('notifications.catalog')
  const tAll = useTranslations()
  const locale = useLocale()

  if (!n.params || !isNotificationType(n.type))
    return { body: n.body, title: n.title }

  const values: Record<string, number | string> = {}
  for (const [k, v] of Object.entries(n.params)) {
    if (NOTIFICATION_MONEY_PARAMS.has(k) && typeof v === 'number')
      values[k] = formatEGP(v, locale, { whole: true })
    else if (k === 'category') values[k] = tAll(`categories.${v}` as never)
    else if (k === 'tag') values[k] = tAll(`tags.action.${v}` as never)
    else if (k === 'date' && typeof v === 'string' && v)
      values[k] = formatDate(v, locale)
    else if (k === 'month' && typeof v === 'string' && v)
      values[k] = formatMonth(v, locale)
    else values[k] = v
  }
  return {
    body: t(`${n.type}.body`, values as never),
    title: t(`${n.type}.title`, values as never)
  }
}
