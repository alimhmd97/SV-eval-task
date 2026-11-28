'use client'

import { useMutation } from '@tanstack/react-query'
import { Repeat } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import {
  acceptBillMutationOptions,
  type Bill,
  dismissBillMutationOptions
} from '@/query/bills'

import { formatEGP } from '@/utils'

import { Button } from '@/components/ui/button'

import { CategoryIcon } from './category-icon'

/**
 * "Looks like a monthly bill" — a detected recurring payment the user
 * confirms (Add as bill) or rejects (Not a bill, never asked again).
 * Used on Goals and right after adding SMS.
 */
export function BillSuggestionCard({
  bill,
  onDone
}: {
  bill: Bill
  onDone?: () => void
}) {
  const t = useTranslations('goals.bills.suggestion')
  const locale = useLocale()
  const accept = useMutation(acceptBillMutationOptions)
  const dismiss = useMutation(dismissBillMutationOptions)
  const busy = accept.isPending || dismiss.isPending

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-accent/40 p-4">
      <div className="flex items-start gap-3">
        <CategoryIcon category={bill.category} className="size-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-primary">
            <Repeat className="size-3.5" />
            {t('title')}
          </p>
          <p className="text-[15px] font-semibold">{bill.merchant}</p>
          <p className="text-[13px] text-muted-foreground tabular-nums">
            {t('body', {
              amount: formatEGP(bill.usualAmountPiastres, locale, {
                whole: true
              }),
              day: bill.dayOfMonth,
              merchant: bill.merchant
            })}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button
          disabled={busy}
          onClick={() => dismiss.mutate(bill.id, { onSuccess: onDone })}
          variant="outline"
        >
          {t('dismiss')}
        </Button>
        <Button
          disabled={busy}
          onClick={() => accept.mutate(bill.id, { onSuccess: onDone })}
        >
          {t('accept')}
        </Button>
      </div>
    </div>
  )
}
