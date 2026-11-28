'use client'

import { WifiOff } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { useOnline } from '@/hooks/use-online'

export function OfflineBanner() {
  const t = useTranslations('common')
  const online = useOnline()
  if (online) return null

  return (
    <div
      className="flex shrink-0 items-center justify-center gap-2 bg-warning/90 px-4 pt-[calc(6px+env(safe-area-inset-top))] pb-1.5 text-[13px] font-medium text-black"
      role="status"
    >
      <WifiOff className="size-4" />
      {t('offline')}
    </div>
  )
}
