'use client'

import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import {
  createGoalMutationOptions,
  type Goal,
  updateGoalMutationOptions
} from '@/query/goals'

import { egpToPiastres } from '@/utils'

import { apiFormValidation, useAppForm } from '@/components/form'
import { BottomSheet } from '@/components/sheets/bottom-sheet'

import {
  GOAL_API_FIELDS,
  goalFormOptions,
  goalFormSchema
} from '../form-options/goal-form-options'
import { GoalFields } from './goal-fields'

type Props = {
  goal?: Goal
  onOpenChange: (open: boolean) => void
  open: boolean
}

export function GoalFormSheet({ goal, onOpenChange, open }: Props) {
  const t = useTranslations('goals.form')
  const tv = useTranslations('goals.form.validation')
  const create = useMutation(createGoalMutationOptions)
  const update = useMutation(updateGoalMutationOptions)

  const form = useAppForm({
    ...goalFormOptions(goal),
    onSubmit: async ({ formApi, value }) => {
      const saved = egpToPiastres(value.savedEgp)
      const body = {
        name: value.name.trim(),
        savedPiastres: Number.isNaN(saved) ? 0 : saved,
        targetDate: new Date(`${value.targetDate}T12:00:00Z`).toISOString(),
        targetPiastres: egpToPiastres(value.targetEgp)
      }
      const ok = await apiFormValidation(
        () =>
          goal
            ? update.mutateAsync({ ...body, id: goal.id })
            : create.mutateAsync(body),
        formApi,
        GOAL_API_FIELDS
      )
      if (ok) onOpenChange(false)
    },
    validators: { onChange: goalFormSchema(tv) }
  })

  return (
    <BottomSheet
      onOpenChange={onOpenChange}
      open={open}
      title={goal ? t('editTitle') : t('createTitle')}
    >
      <form
        className="flex flex-col gap-6 pt-2"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <GoalFields form={form} />
        <form.AppForm>
          <form.StickySubmitBar label={goal ? t('save') : t('create')} />
        </form.AppForm>
      </form>
    </BottomSheet>
  )
}
