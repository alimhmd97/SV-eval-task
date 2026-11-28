'use client'

import { useLocale, useTranslations } from 'next-intl'

import type { MonthSummary } from '@/query/me'

import { cn, formatEGP } from '@/utils'

import { Amount } from '@/components/money/amount'
import { ProgressBar } from '@/components/money/progress-bar'

const STATE_STYLES = {
  careful: 'text-amber-700 dark:text-warning',
  good: 'text-success',
  over: 'text-danger'
} as const

/** Monthly "doing well or not" bar: spent vs budget, with today's marker. */
export function PaceCard({ month }: { month: MonthSummary }) {
  const t = useTranslations('home.pace')
  const tCat = useTranslations('categories')
  const locale = useLocale()
  const money = (p: number) => formatEGP(p, locale, { whole: true })
  const hasBudget = month.budgetPiastres > 0

  const message = !hasBudget
    ? t('noBudget')
    : month.state === 'good'
      ? t('good', { amount: money(month.savingPiastres) })
      : month.state === 'careful'
        ? t('careful', {
            amount: money(month.remainingPiastres),
            days: month.daysLeft
          })
        : t('over', {
            amount: money(month.overPiastres),
            category: month.topCategory ? tCat(month.topCategory as never) : '—'
          })

  return (
    <section className="rounded-3xl border bg-card p-5">
      <h2 className="text-sm font-medium text-muted-foreground">
        {t('title')}
      </h2>
      <p className="mt-1 text-[30px] leading-tight font-semibold">
        <Amount piastres={month.spentPiastres} whole />
      </p>
      {hasBudget && (
        <>
          <p className="text-[13px] text-muted-foreground tabular-nums">
            {t('spentOf', {
              budget: money(month.budgetPiastres),
              spent: money(month.spentPiastres)
            })}
          </p>
          <ProgressBar
            className="mt-4"
            label={t('title')}
            marker={(month.dayOfMonth / month.daysInMonth) * 100}
            tone={month.state}
            value={(month.spentPiastres / month.budgetPiastres) * 100}
          />
          <p className="mt-2 text-[13px] text-muted-foreground tabular-nums">
            {t('projected', { amount: money(month.projectedPiastres) })}
          </p>
        </>
      )}
      <p
        className={cn(
          'mt-3 text-[15px] font-medium',
          hasBudget ? STATE_STYLES[month.state] : 'text-muted-foreground'
        )}
      >
        {message}
      </p>
    </section>
  )
}
