'use client'

import { Play, Square } from 'lucide-react'
import { useTranslations } from 'next-intl'

import {
  NOTIFICATION_CATALOG,
  NOTIFICATION_TYPES,
  visibleInMode
} from '@/lib/notifications/catalog'

import { useMode } from '@/hooks/use-mode'

import { Screen } from '@/components/shell/screen'
import { Button } from '@/components/ui/button'

import { SimulatorCard } from '../components/simulator-card'
import { useSendNotification } from '../hooks/use-send-notification'

/** Every notification in the catalog gets a trigger button (no real push). */
export function SimulatorScreen() {
  const t = useTranslations('notifications.simulator')
  const { mode } = useMode()
  const { pending, playAll, playing, send, stop } = useSendNotification()
  const available = NOTIFICATION_TYPES.filter((type) =>
    visibleInMode(type, mode)
  )

  return (
    <Screen backHref="/more" title={t('title')} transition="push">
      <div className="flex flex-col gap-4 px-4 pt-2 pb-28">
        <p className="rounded-2xl bg-accent p-4 text-[14px] leading-relaxed text-accent-foreground">
          {t('intro')}
        </p>
        <ul className="flex flex-col gap-2">
          {NOTIFICATION_TYPES.map((type) => (
            <li key={type}>
              <SimulatorCard
                active={!!playing && available[playing.index] === type}
                disabled={!visibleInMode(type, mode)}
                entry={NOTIFICATION_CATALOG[type]}
                onSend={() => send(type)}
                sending={pending || !!playing}
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="sticky bottom-0 z-10 border-t bg-background/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur lg:rounded-t-2xl">
        {playing ? (
          <Button className="h-12 w-full" onClick={stop} variant="outline">
            <Square className="size-4" />
            {t('stop')} ·{' '}
            {t('playing', { current: playing.index + 1, total: playing.total })}
          </Button>
        ) : (
          <Button
            className="h-12 w-full"
            disabled={pending}
            onClick={() => playAll(available)}
          >
            <Play className="size-5 rtl:-scale-x-100" />
            {t('sendAll')}
          </Button>
        )}
      </div>
    </Screen>
  )
}
