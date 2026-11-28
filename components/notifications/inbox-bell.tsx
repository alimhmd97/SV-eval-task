'use client'

import Link from 'next/link'

import { useQuery } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { getUnreadCountQuery } from '@/query/notifications'

/** Bell with unread badge (Home header) → the inbox. */
export function InboxBell() {
  const t = useTranslations('notifications.inbox')
  const { data: count = 0 } = useQuery(getUnreadCountQuery())

  return (
    <Link
      aria-label={
        count ? `${t('title')} · ${t('unread', { count })}` : t('title')
      }
      className="relative flex size-11 items-center justify-center rounded-full transition hover:bg-muted active:bg-muted"
      href="/notifications"
    >
      <Bell className="size-6" />
      {count > 0 && (
        <span className="absolute end-1.5 top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[11px] leading-none font-semibold text-white tabular-nums">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  )
}
