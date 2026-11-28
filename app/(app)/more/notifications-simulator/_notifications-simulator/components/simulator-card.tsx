'use client'

import { Info, Send } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Popover } from 'radix-ui'

import type { CatalogEntry } from '@/lib/notifications/catalog'

import { cn } from '@/utils'

import { NotificationIcon } from '@/components/notifications/notification-icon'
import { Button } from '@/components/ui/button'

type Props = {
  active?: boolean
  disabled: boolean
  entry: CatalogEntry
  onSend: () => void
  sending: boolean
}

/**
 * One catalog row: icon, title, a short "When:" line, Send. The info icon
 * opens the full real-app trigger on tap (no hover-only tooltip).
 */
export function SimulatorCard({
  active,
  disabled,
  entry,
  onSend,
  sending
}: Props) {
  const t = useTranslations('notifications')
  const key = entry.type

  return (
    <div
      aria-disabled={disabled || undefined}
      className={cn(
        'flex items-center gap-3 rounded-2xl border bg-card p-4 transition',
        active && 'border-primary ring-2 ring-primary/25',
        disabled && 'opacity-60'
      )}
    >
      <NotificationIcon type={key} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <p className="truncate text-[15px] font-semibold">
            {t(`catalog.${key}.label`)}
          </p>
          <Popover.Root>
            <Popover.Trigger
              aria-label={t('simulator.info')}
              className="-m-2 flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition active:bg-muted"
            >
              <Info className="size-4" />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                className="z-[70] max-w-72 rounded-2xl border bg-popover p-3 text-[13px] leading-relaxed text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=open]:fade-in-0"
                collisionPadding={16}
                sideOffset={6}
              >
                <p className="font-semibold">{t('simulator.info')}</p>
                <p className="mt-1 text-muted-foreground">
                  {t(`catalog.${key}.when`)}
                </p>
                <Popover.Arrow className="fill-popover" />
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
        <p className="truncate text-[13px] text-muted-foreground">
          {disabled
            ? t('simulator.detailedOnly')
            : `${t('simulator.whenLabel')} ${t(`catalog.${key}.short`)}`}
        </p>
      </div>
      <Button
        aria-label={`${t('simulator.send')} · ${t(`catalog.${key}.label`)}`}
        disabled={disabled || sending}
        onClick={onSend}
        size="sm"
        variant="secondary"
      >
        <Send className="size-4 rtl:-scale-x-100" />
        {t('simulator.send')}
      </Button>
    </div>
  )
}
