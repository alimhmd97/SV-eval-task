'use client'

import { PiggyBank } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import type { Goal } from '@/query/goals'

import { formatDate, formatEGP, formatPercent } from '@/utils'

import { ProgressBar } from '@/components/money/progress-bar'
import { Button } from '@/components/ui/button'

export function GoalCard({ goal, onEdit }: { goal: Goal; onEdit: () => void }) {
  const t = useTranslations('goals.goal')
  const ts = useTranslations('home.savings')
  const locale = useLocale()
  const money = (p: number) => formatEGP(p, locale, { whole: true })

  return (
    <section className="rounded-3xl border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <PiggyBank className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[17px] font-semibold">{goal.name}</h2>
          <p className="text-[13px] text-muted-foreground">
            {t('due', {
              date: formatDate(goal.targetDate, locale, {
                month: 'long',
                year: 'numeric'
              })
            })}
          </p>
        </div>
        <Button onClick={onEdit} size="sm" variant="secondary">
          {t('edit')}
        </Button>
      </div>
      <div className="mt-4 flex items-baseline justify-between">
        <p className="text-[22px] font-semibold tabular-nums">
          {money(goal.savedPiastres)}
        </p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {formatPercent(goal.percent)}
        </p>
      </div>
      <ProgressBar
        className="mt-2"
        label={goal.name}
        tone="good"
        value={goal.percent}
      />
      <p className="mt-2 text-[13px] text-muted-foreground tabular-nums">
        {ts('progress', {
          saved: money(goal.savedPiastres),
          target: money(goal.targetPiastres)
        })}
      </p>
      <p className="mt-3 text-[15px] font-medium">
        {goal.reached
          ? t('reached')
          : t('monthly', { amount: money(goal.requiredMonthlyPiastres) })}
      </p>
    </section>
  )
}
