import { formOptions } from '@tanstack/react-form-nextjs'
import { z } from 'zod'

import { egpToPiastres } from '@/utils/formatters'

export const budgetFormSchema = (t: (key: 'amountRequired') => string) =>
  z.object({
    limitEgp: z
      .string()
      .refine((v) => egpToPiastres(v) > 0, { message: t('amountRequired') })
  })

export type BudgetFormValues = z.infer<ReturnType<typeof budgetFormSchema>>

export const budgetFormOptions = (limitPiastres?: number) =>
  formOptions({
    defaultValues: {
      limitEgp: limitPiastres
        ? (limitPiastres / 100).toLocaleString('en-US')
        : ''
    } as BudgetFormValues
  })
