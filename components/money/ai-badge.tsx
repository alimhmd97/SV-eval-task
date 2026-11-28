'use client'

import { Sparkles } from 'lucide-react'
import { useTranslations } from 'next-intl'

/** "Tagged by AI" chip (icon + word, never color alone). */
export function AiBadge() {
  const t = useTranslations('activity.taggedBy')
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded-full bg-primary/10 px-2 text-[12px] font-medium text-primary">
      <Sparkles className="size-3" />
      {t('ai')}
    </span>
  )
}
