import { formOptions } from '@tanstack/react-form-nextjs'
import { z } from 'zod'

import type { Goal } from '@/query/goals'
import type { Me } from '@/query/me'

import { MODES } from '@/types/enums'

import { egpToPiastres } from '@/utils/formatters'

type Key = 'amountRequired' | 'budgetRequired' | 'dateFuture' | 'nameRequired'

/** Step 1 picks demo data or an empty start. Step 4 (goal) is optional: empty name + amount = skip. */
export const onboardingFormSchema = (t: (key: Key) => string) =>
  z
    .object({
      budgetEgp: z
        .string()
        .refine((v) => egpToPiastres(v) > 0, { message: t('budgetRequired') }),
      goalDate: z.string(),
      goalName: z.string().trim(),
      goalTargetEgp: z.string(),
      mode: z.enum(MODES),
      start: z.enum(['demo', 'empty'])
    })
    .superRefine((v, ctx) => {
      const wantsGoal = v.goalName !== '' || v.goalTargetEgp.trim() !== ''
      if (!wantsGoal) return
      if (!v.goalName)
        ctx.addIssue({
          code: 'custom',
          message: t('nameRequired'),
          path: ['goalName']
        })
      if (!(egpToPiastres(v.goalTargetEgp) > 0))
        ctx.addIssue({
          code: 'custom',
          message: t('amountRequired'),
          path: ['goalTargetEgp']
        })
      if (!v.goalDate || Date.parse(`${v.goalDate}T23:59:59`) <= Date.now())
        ctx.addIssue({
          code: 'custom',
          message: t('dateFuture'),
          path: ['goalDate']
        })
    })

export type OnboardingFormValues = z.infer<
  ReturnType<typeof onboardingFormSchema>
>

/** Fields shown on each step, validated before moving on. */
export const STEP_FIELDS: (keyof OnboardingFormValues)[][] = [
  ['start'],
  ['mode'],
  ['budgetEgp'],
  ['goalName', 'goalTargetEgp', 'goalDate']
]

const egp = (piastres: number) =>
  piastres ? (piastres / 100).toLocaleString('en-US') : ''

export const onboardingFormOptions = (me?: Me, goal?: Goal | null) =>
  formOptions({
    defaultValues: {
      budgetEgp: egp(me?.monthlyBudgetPiastres ?? 0),
      goalDate: goal?.targetDate.slice(0, 10) ?? '',
      goalName: goal?.name ?? '',
      goalTargetEgp: egp(goal?.targetPiastres ?? 0),
      mode: me?.mode ?? 'simple',
      start: 'demo'
    } as OnboardingFormValues
  })
