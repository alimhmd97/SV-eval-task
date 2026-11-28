'use client'

import Link from 'next/link'

import { ChevronRight, PiggyBank } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import type { Goal } from '@/query/goals'

import { formatEGP } from '@/utils'

import { ProgressBar } from '@/components/money/progress-bar'

export function SavingsCard({ goal }: { goal: Goal | null }) {
  const t = useTranslations('home.savings')
  const tg = useTranslations('goals.goal')
  const locale = useLocale()
  const money = (p: number) => formatEGP(p, locale, { whole: true })

  return (
    <Link
      className="block rounded-3xl border bg-card p-5 transition active:scale-[0.98] active:bg-muted"
      href="/goals"
    >
      <div className="flex items-center gap-2">
        <PiggyBank className="size-5 text-primary" />
        <h2 className="flex-1 text-sm font-medium">
          {goal ? goal.name : t('title')}
        </h2>
        <ChevronRight className="size-5 text-muted-foreground rtl:rotate-180" />
      </div>
      {goal ? (
        <>
          <p className="mt-2 text-[15px] font-semibold tabular-nums">
            {t('progress', {
              saved: money(goal.savedPiastres),
              target: money(goal.targetPiastres)
            })}
          </p>
          <ProgressBar
            className="mt-3"
            label={t('title')}
            tone="good"
            value={goal.percent}
          />
          <p className="mt-2 text-[13px] text-muted-foreground">
            {goal.reached
              ? tg('reached')
              : tg('monthly', { amount: money(goal.requiredMonthlyPiastres) })}
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">{t('noGoal')}</p>
      )}
    </Link>
  )
}
