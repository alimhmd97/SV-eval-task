import { formOptions } from '@tanstack/react-form-nextjs'
import { z } from 'zod'

import type { Transaction } from '@/query/transactions'

import { CATEGORIES, type Category, isCategory } from '@/types/enums'

export const transactionFormSchema = (t: (key: 'noteTooLong') => string) =>
  z.object({
    category: z.enum(CATEGORIES),
    note: z
      .string()
      .trim()
      .max(140, { message: t('noteTooLong') })
  })

export type TransactionFormValues = z.infer<
  ReturnType<typeof transactionFormSchema>
>

export const TRANSACTION_DEFAULTS: TransactionFormValues = {
  category: 'other',
  note: ''
}

export const transactionFormOptions = (tx?: Transaction) =>
  formOptions({
    defaultValues: {
      category:
        tx && isCategory(tx.category)
          ? (tx.category as Category)
          : TRANSACTION_DEFAULTS.category,
      note: tx?.note ?? TRANSACTION_DEFAULTS.note
    } as TransactionFormValues
  })
