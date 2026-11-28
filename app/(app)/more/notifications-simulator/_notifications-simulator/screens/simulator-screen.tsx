'use client'

import { useTranslations } from 'next-intl'

import {
  NOTIFICATION_CATALOG,
  SIMULATOR_TYPES
} from '@/lib/notifications/catalog'

import { Screen } from '@/components/shell/screen'

import { SimulatorCard } from '../components/simulator-card'
import { useSendNotification } from '../hooks/use-send-notification'

/**
 * A trigger button for each date/schedule-based notification (no real push).
 * Every button works in both modes; without matching data the catalog
 * example is sent.
 */
export function SimulatorScreen() {
  const t = useTranslations('notifications.simulator')
  const { pending, send } = useSendNotification()

  return (
    <Screen backHref="/more" title={t('title')} transition="push">
      <div className="flex flex-col gap-4 px-4 pt-2 pb-8">
        <p className="rounded-2xl bg-accent p-4 text-[14px] leading-relaxed text-accent-foreground">
          {t('intro')}
        </p>
        <ul className="flex flex-col gap-2">
          {SIMULATOR_TYPES.map((type) => (
            <li key={type}>
              <SimulatorCard
                entry={NOTIFICATION_CATALOG[type]}
                onSend={() => send(type)}
                sending={pending}
              />
            </li>
          ))}
        </ul>
      </div>
    </Screen>
  )
}
