'use client'

import { useState } from 'react'

import { useMutation } from '@tanstack/react-query'
import { Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

import {
  type Bill,
  createBillMutationOptions,
  deleteBillMutationOptions,
  updateBillMutationOptions
} from '@/query/bills'

import { CATEGORIES } from '@/types/enums'

import { egpToPiastres } from '@/utils'

import { apiFormValidation, useAppForm } from '@/components/form'
import { CategoryIcon } from '@/components/money/category-icon'
import { BottomSheet } from '@/components/sheets/bottom-sheet'
import { ConfirmSheet } from '@/components/sheets/confirm-sheet'
import { Button } from '@/components/ui/button'

import {
  BILL_API_FIELDS,
  billFormOptions,
  billFormSchema
} from '../form-options/bill-form-options'

type Props = {
  bill?: Bill
  onOpenChange: (open: boolean) => void
  open: boolean
}

/** Add a bill by hand (rent, school fees…) or edit / delete a tracked one. */
export function BillFormSheet({ bill, onOpenChange, open }: Props) {
  const t = useTranslations('goals.billForm')
  const tv = useTranslations('goals.billForm.validation')
  const tCat = useTranslations('categories')
  const create = useMutation(createBillMutationOptions)
  const update = useMutation(updateBillMutationOptions)
  const del = useMutation(deleteBillMutationOptions)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const form = useAppForm({
    ...billFormOptions(bill),
    onSubmit: async ({ formApi, value }) => {
      const body = {
        category: value.category,
        dayOfMonth: Number(value.day),
        merchant: value.merchant.trim(),
        usualAmountPiastres: egpToPiastres(value.amountEgp)
      }
      const ok = await apiFormValidation(
        () =>
          bill
            ? update.mutateAsync({ ...body, id: bill.id })
            : create.mutateAsync(body),
        formApi,
        BILL_API_FIELDS
      )
      if (ok) onOpenChange(false)
    },
    validators: { onChange: billFormSchema(tv) }
  })

  return (
    <>
      <BottomSheet
        onOpenChange={onOpenChange}
        open={open}
        title={bill ? t('editTitle') : t('createTitle')}
      >
        <form
          className="flex flex-col gap-5 pt-2"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <form.AppField name="merchant">
            {(field) => (
              <field.Input
                enterKeyHint="next"
                label={t('name.label')}
                maxLength={40}
                placeholder={t('name.placeholder')}
                required
              />
            )}
          </form.AppField>
          <form.AppField name="amountEgp">
            {(field) => (
              <field.MoneyInput
                enterKeyHint="next"
                label={t('amount.label')}
                required
              />
            )}
          </form.AppField>
          <form.AppField name="day">
            {(field) => (
              <field.Input
                enterKeyHint="done"
                hint={t('day.hint')}
                inputMode="numeric"
                label={t('day.label')}
                maxLength={2}
                placeholder="1"
                required
              />
            )}
          </form.AppField>
          <form.AppField name="category">
            {(field) => (
              <field.SheetSelect
                label={t('category.label')}
                options={CATEGORIES.map((c) => ({
                  icon: <CategoryIcon category={c} className="size-8" />,
                  label: tCat(c),
                  value: c
                }))}
                required
                sheetTitle={t('category.sheetTitle')}
              />
            )}
          </form.AppField>
          {bill && (
            <Button
              className="text-destructive"
              onClick={() => setConfirmDelete(true)}
              type="button"
              variant="ghost"
            >
              <Trash2 />
              {t('delete')}
            </Button>
          )}
          <form.AppForm>
            <form.StickySubmitBar label={bill ? t('save') : t('create')} />
          </form.AppForm>
        </form>
      </BottomSheet>
      {bill && (
        <ConfirmSheet
          confirmLabel={t('deleteConfirm.confirm')}
          description={t('deleteConfirm.description', {
            merchant: bill.merchant
          })}
          onConfirm={() =>
            del.mutate(bill.id, { onSuccess: () => onOpenChange(false) })
          }
          onOpenChange={setConfirmDelete}
          open={confirmDelete}
          title={t('deleteConfirm.title')}
          tone="danger"
        />
      )}
    </>
  )
}
