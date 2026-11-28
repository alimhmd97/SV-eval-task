import { formOptions } from '@tanstack/react-form-nextjs'
import { z } from 'zod'

import type { Goal } from '@/query/goals'

import { egpToPiastres } from '@/utils/formatters'

type Key =
  | 'amountRequired'
  | 'dateFuture'
  | 'dateRequired'
  | 'nameRequired'
  | 'savedTooHigh'

export const goalFormSchema = (t: (key: Key) => string) =>
  z
    .object({
      name: z
        .string()
        .trim()
        .min(1, { message: t('nameRequired') }),
      savedEgp: z.string(),
      targetDate: z
        .string()
        .min(1, { message: t('dateRequired') })
        .refine((v) => !v || Date.parse(`${v}T23:59:59`) > Date.now(), {
          message: t('dateFuture')
        }),
      targetEgp: z
        .string()
        .refine((v) => egpToPiastres(v) > 0, { message: t('amountRequired') })
    })
    .refine((v) => !(egpToPiastres(v.savedEgp) > egpToPiastres(v.targetEgp)), {
      message: t('savedTooHigh'),
      path: ['savedEgp']
    })

export type GoalFormValues = z.infer<ReturnType<typeof goalFormSchema>>

export const GOAL_DEFAULTS: GoalFormValues = {
  name: '',
  savedEgp: '',
  targetDate: '',
  targetEgp: ''
}

const egp = (piastres: number) => (piastres / 100).toLocaleString('en-US')

export const goalFormOptions = (goal?: Goal) =>
  formOptions({
    defaultValues: {
      name: goal?.name ?? GOAL_DEFAULTS.name,
      savedEgp: goal ? egp(goal.savedPiastres) : GOAL_DEFAULTS.savedEgp,
      targetDate: goal?.targetDate?.slice(0, 10) ?? GOAL_DEFAULTS.targetDate,
      targetEgp: goal ? egp(goal.targetPiastres) : GOAL_DEFAULTS.targetEgp
    } as GoalFormValues
  })

/** API field names → form field names, for apiFormValidation. */
export const GOAL_API_FIELDS = {
  savedPiastres: 'savedEgp',
  targetPiastres: 'targetEgp'
}
