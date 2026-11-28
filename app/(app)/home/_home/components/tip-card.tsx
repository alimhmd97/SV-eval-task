'use client'

import { Lightbulb } from 'lucide-react'
import { useTranslations } from 'next-intl'

const TIP_COUNT = 5

/** Phase 1: a rotating sample tip. The AI tip of the day comes in Phase 4. */
export function TipCard({ day }: { day: number }) {
  const t = useTranslations('home.tip')
  const index = String(day % TIP_COUNT) as '0' | '1' | '2' | '3' | '4'

  return (
    <section className="rounded-3xl bg-accent p-5 text-accent-foreground">
      <div className="flex items-center gap-2">
        <Lightbulb className="size-5" />
        <h2 className="text-sm font-semibold">{t('title')}</h2>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed">{t(`items.${index}`)}</p>
      <p className="mt-2 text-[12px] opacity-70">{t('note')}</p>
    </section>
  )
}
