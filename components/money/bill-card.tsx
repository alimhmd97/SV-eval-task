'use client'

import { useLocale, useTranslations } from 'next-intl'

import type { Bill } from '@/query/bills'

import { cn, formatDate, formatEGP } from '@/utils'

import { CategoryIcon } from './category-icon'

/** Merchant, usual amount, "due in 3 days" badge, paid/unpaid state. */
export function BillCard({ bill }: { bill: Bill }) {
  const t = useTranslations('goals.bills')
  const locale = useLocale()
  const soon = !bill.paidThisCycle && bill.daysUntilDue <= 3

  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
      <CategoryIcon category={bill.category} className="size-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-[15px] font-semibold">
          <span className="truncate">{bill.merchant}</span>
          {bill.detected && (
            <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
              {t('detected')}
            </span>
          )}
        </p>
        <p className="text-[13px] text-muted-foreground tabular-nums">
          {t('usual', { amount: formatEGP(bill.usualAmountPiastres, locale) })}{' '}
          · {formatDate(bill.nextDueAt, locale)}
        </p>
      </div>
      <span
        className={cn(
          'shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium',
          bill.paidThisCycle
            ? 'bg-success/12 text-success'
            : soon
              ? 'bg-warning/15 text-amber-700 dark:text-warning'
              : 'bg-muted text-muted-foreground'
        )}
      >
        {bill.paidThisCycle ? t('paid') : t('due', { days: bill.daysUntilDue })}
      </span>
    </div>
  )
}
