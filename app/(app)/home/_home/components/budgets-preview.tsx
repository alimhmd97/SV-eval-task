'use client'

import { useTranslations } from 'next-intl'

import type { Budget } from '@/query/budgets'

import { SectionTitle } from '@/components/list/section-title'
import { BudgetCard } from '@/components/money/budget-card'

/** Detailed mode: the categories closest to their limit. */
export function BudgetsPreview({ budgets }: { budgets: Budget[] }) {
  const t = useTranslations('home.budgets')
  if (!budgets.length) return null

  return (
    <section>
      <SectionTitle href="/goals" linkLabel={t('title')}>
        {t('title')}
      </SectionTitle>
      <ul className="flex flex-col gap-2">
        {budgets.map((b) => (
          <li key={b.id}>
            <BudgetCard budget={b} />
          </li>
        ))}
      </ul>
    </section>
  )
}
