'use client'

import { Pencil } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import type { Budget } from '@/query/budgets'

import { cn, formatEGP, formatPercent } from '@/utils'

import { CategoryIcon } from './category-icon'
import { ProgressBar } from './progress-bar'

const CHIP = {
  careful: 'bg-warning/15 text-amber-700 dark:text-warning',
  good: 'bg-success/12 text-success',
  over: 'bg-danger/12 text-danger'
} as const

/** Category, progress bar (spent / limit), "80%" chip colored by state. */
export function BudgetCard({
  budget,
  onEdit
}: {
  budget: Budget
  onEdit?: (budget: Budget) => void
}) {
  const t = useTranslations('goals.budgets')
  const tCat = useTranslations('categories')
  const locale = useLocale()
  const label = tCat(budget.category as never)

  const body = (
    <>
      <div className="flex items-center gap-3">
        <CategoryIcon category={budget.category} className="size-9 shrink-0" />
        <p className="min-w-0 flex-1 truncate text-[15px] font-semibold">
          {label}
        </p>
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums',
            CHIP[budget.state]
          )}
        >
          {formatPercent(budget.percent)}
        </span>
        {onEdit && <Pencil className="size-4 text-muted-foreground" />}
      </div>
      <ProgressBar
        className="mt-3 h-2.5"
        label={label}
        tone={budget.state}
        value={budget.percent}
      />
      <p className="mt-2 text-[13px] text-muted-foreground tabular-nums">
        {t('of', {
          limit: formatEGP(budget.monthlyLimitPiastres, locale, {
            whole: true
          }),
          spent: formatEGP(budget.spentPiastres, locale, { whole: true })
        })}
      </p>
    </>
  )

  const className = 'bg-card block w-full rounded-2xl border p-4 text-start'
  return onEdit ? (
    <button
      aria-label={`${t('edit')}: ${label}`}
      className={cn(
        className,
        'transition active:scale-[0.98] active:bg-muted'
      )}
      onClick={() => onEdit(budget)}
      type="button"
    >
      {body}
    </button>
  ) : (
    <div className={className}>{body}</div>
  )
}
