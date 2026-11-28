'use client'

import { useTranslations } from 'next-intl'

import { SectionTitle } from '@/components/list/section-title'
import { DailyBars } from '@/components/money/daily-bars'

export function SpendingChart({
  daily
}: {
  daily: { date: string; spentPiastres: number }[]
}) {
  const t = useTranslations('home.chart')

  return (
    <section>
      <SectionTitle>{t('title')}</SectionTitle>
      <div className="rounded-3xl border bg-card p-4">
        <DailyBars data={daily} />
      </div>
    </section>
  )
}
