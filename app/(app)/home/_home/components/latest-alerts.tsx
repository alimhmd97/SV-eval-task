'use client'

import { BellOff } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { NotificationItem } from '@/query/notifications'

import { SectionTitle } from '@/components/list/section-title'
import { NotificationCard } from '@/components/notifications/notification-card'

export function LatestAlerts({ alerts }: { alerts: NotificationItem[] }) {
  const t = useTranslations('home.alerts')

  return (
    <section>
      <SectionTitle>{t('title')}</SectionTitle>
      {alerts.length ? (
        <ul className="flex flex-col gap-2">
          {alerts.map((n) => (
            <li key={n.id}>
              <NotificationCard notification={n} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
          <BellOff className="size-5" />
          {t('empty')}
        </p>
      )}
    </section>
  )
}
