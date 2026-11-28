'use client'

import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import { type Budget, updateBudgetMutationOptions } from '@/query/budgets'
import { updateMeMutationOptions } from '@/query/me'

import { egpToPiastres } from '@/utils'

import { apiFormValidation, useAppForm } from '@/components/form'
import { BottomSheet } from '@/components/sheets/bottom-sheet'

import {
  budgetFormOptions,
  budgetFormSchema
} from '../form-options/budget-form-options'

/**
 * Edits one category limit (Detailed) or the single monthly total (Simple).
 * Mounted with a `key` per target so the defaults reset.
 */
export function BudgetFormSheet({
  budget,
  monthlyPiastres,
  onOpenChange,
  open
}: {
  budget?: Budget
  monthlyPiastres?: number
  onOpenChange: (open: boolean) => void
  open: boolean
}) {
  const t = useTranslations('goals.budgetForm')
  const tv = useTranslations('goals.budgetForm.validation')
  const tCat = useTranslations('categories')
  const updateBudget = useMutation(updateBudgetMutationOptions)
  const updateMe = useMutation(updateMeMutationOptions)

  const form = useAppForm({
    ...budgetFormOptions(budget?.monthlyLimitPiastres ?? monthlyPiastres),
    onSubmit: async ({ formApi, value }) => {
      const piastres = egpToPiastres(value.limitEgp)
      const ok = await apiFormValidation(
        () =>
          budget
            ? updateBudget.mutateAsync({
                id: budget.id,
                monthlyLimitPiastres: piastres
              })
            : updateMe.mutateAsync({ monthlyBudgetPiastres: piastres }),
        formApi,
        { monthlyBudgetPiastres: 'limitEgp', monthlyLimitPiastres: 'limitEgp' }
      )
      if (ok) onOpenChange(false)
    },
    validators: { onChange: budgetFormSchema(tv) }
  })

  return (
    <BottomSheet
      onOpenChange={onOpenChange}
      open={open}
      title={
        budget
          ? t('title', { category: tCat(budget.category as never) })
          : t('monthlyTitle')
      }
    >
      <form
        className="flex flex-col gap-6 pt-2"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.AppField name="limitEgp">
          {(field) => <field.MoneyInput label={t('limit.label')} required />}
        </form.AppField>
        <form.AppForm>
          <form.StickySubmitBar label={t('save')} />
        </form.AppForm>
      </form>
    </BottomSheet>
  )
}
