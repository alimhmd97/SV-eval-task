import { formOptions } from '@tanstack/react-form-nextjs'
import { z } from 'zod'

import type { Bill } from '@/query/bills'

import { egpToPiastres } from '@/utils/formatters'

type Key = 'amountRequired' | 'dayRange' | 'nameRequired'

export const billFormSchema = (t: (key: Key) => string) =>
  z.object({
    amountEgp: z
      .string()
      .refine((v) => egpToPiastres(v) > 0, { message: t('amountRequired') }),
    category: z.string().min(1),
    day: z.string().refine(
      (v) => {
        const n = Number(v)
        return Number.isInteger(n) && n >= 1 && n <= 31
      },
      { message: t('dayRange') }
    ),
    merchant: z
      .string()
      .trim()
      .min(1, { message: t('nameRequired') })
  })

export type BillFormValues = z.infer<ReturnType<typeof billFormSchema>>

export const billFormOptions = (bill?: Bill) =>
  formOptions({
    defaultValues: {
      amountEgp: bill
        ? (bill.usualAmountPiastres / 100).toLocaleString('en-US')
        : '',
      category: bill?.category ?? 'utilities',
      day: bill ? String(bill.dayOfMonth) : '',
      merchant: bill?.merchant ?? ''
    } as BillFormValues
  })

/** API field names → form field names, for apiFormValidation. */
export const BILL_API_FIELDS = {
  dayOfMonth: 'day',
  usualAmountPiastres: 'amountEgp'
}
