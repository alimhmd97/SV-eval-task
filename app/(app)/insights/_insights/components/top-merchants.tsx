'use client'

import { useTranslations } from 'next-intl'

import { SectionTitle } from '@/components/list/section-title'
import { Amount } from '@/components/money/amount'

type Merchant = { count: number; merchant: string; totalPiastres: number }

/** Rank, merchant, total, count — a card list, not a table. */
export function TopMerchants({ merchants }: { merchants: Merchant[] }) {
  const t = useTranslations('insights.merchants')

  return (
    <section>
      <SectionTitle>{t('title')}</SectionTitle>
      <ol className="flex flex-col gap-2">
        {merchants.map((m, i) => (
          <li
            className="flex items-center gap-3 rounded-2xl border bg-card p-4"
            key={m.merchant}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-sm font-semibold tabular-nums">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{m.merchant}</p>
              <p className="text-[13px] text-muted-foreground">
                {t('count', { count: m.count })}
              </p>
            </div>
            <Amount
              className="text-[15px] font-semibold"
              piastres={m.totalPiastres}
              whole
            />
          </li>
        ))}
      </ol>
    </section>
  )
}
