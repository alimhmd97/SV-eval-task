'use client'

import { TrendingDown, TrendingUp } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { cn, formatEGP } from '@/utils'

export function MonthCompare({
  lastPiastres,
  thisPiastres
}: {
  lastPiastres: number
  thisPiastres: number
}) {
  const t = useTranslations('insights.compare')
  const locale = useLocale()
  const diff = thisPiastres - lastPiastres
  const max = Math.max(thisPiastres, lastPiastres, 1)
  const money = (p: number) => formatEGP(p, locale, { whole: true })

  const rows = [
    { label: t('thisMonth'), tone: 'bg-chart-1', value: thisPiastres },
    {
      label: t('lastMonth'),
      tone: 'bg-muted-foreground/40',
      value: lastPiastres
    }
  ]

  return (
    <section className="rounded-3xl border bg-card p-5">
      <h2 className="text-sm font-medium">{t('title')}</h2>
      <div className="mt-3 flex flex-col gap-3">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="flex justify-between text-[13px]">
              <span className="text-muted-foreground">{r.label}</span>
              <span className="font-medium tabular-nums">{money(r.value)}</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn('h-full rounded-full', r.tone)}
                style={{ width: `${(r.value / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <p
        className={cn(
          'mt-3 flex items-center gap-1.5 text-[15px] font-medium',
          diff > 0
            ? 'text-danger'
            : diff < 0
              ? 'text-success'
              : 'text-muted-foreground'
        )}
      >
        {diff > 0 ? (
          <TrendingUp className="size-5" />
        ) : diff < 0 ? (
          <TrendingDown className="size-5" />
        ) : null}
        {diff > 0
          ? t('more', { amount: money(diff) })
          : diff < 0
            ? t('less', { amount: money(-diff) })
            : t('same')}
      </p>
    </section>
  )
}
