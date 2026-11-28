'use client'

import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import {
  type Transaction,
  updateTransactionMutationOptions
} from '@/query/transactions'

import { apiFormValidation, useAppForm } from '@/components/form'

import {
  transactionFormOptions,
  transactionFormSchema
} from '../form-options/transaction-form-options'
import { TransactionFields } from './transaction-fields'

/** Detailed mode: edit category and note. Lives inside the detail sheet. */
export function EditTransactionForm({
  onDone,
  tx
}: {
  onDone: () => void
  tx: Transaction
}) {
  const t = useTranslations('activity.edit')
  const tv = useTranslations('activity.edit.validation')
  const update = useMutation(updateTransactionMutationOptions)

  const form = useAppForm({
    ...transactionFormOptions(tx),
    onSubmit: async ({ formApi, value }) => {
      const ok = await apiFormValidation(
        () =>
          update.mutateAsync({
            category: value.category,
            id: tx.id,
            note: value.note.trim() || null
          }),
        formApi
      )
      if (ok) onDone()
    },
    validators: { onChange: transactionFormSchema(tv) }
  })

  return (
    <form
      className="flex flex-col gap-6 pt-2"
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <TransactionFields form={form} />
      <form.AppForm>
        <form.StickySubmitBar label={t('save')} />
      </form.AppForm>
    </form>
  )
}
