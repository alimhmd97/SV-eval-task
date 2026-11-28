'use client'

import { CalendarCheck } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { Bill } from '@/query/bills'

import { SectionTitle } from '@/components/list/section-title'
import { BillCard } from '@/components/money/bill-card'

export function UpcomingBills({ bills }: { bills: Bill[] }) {
  const t = useTranslations('home.bills')

  return (
    <section>
      <SectionTitle href="/goals" linkLabel={t('title')}>
        {t('title')}
      </SectionTitle>
      {bills.length ? (
        <ul className="flex flex-col gap-2">
          {bills.map((bill) => (
            <li key={bill.id}>
              <BillCard bill={bill} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
          <CalendarCheck className="size-5" />
          {t('empty')}
        </p>
      )}
    </section>
  )
}
