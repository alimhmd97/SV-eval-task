'use client'

import { useTranslations } from 'next-intl'

import { CATEGORIES } from '@/types/enums'

import { withForm } from '@/components/form'
import { CategoryIcon } from '@/components/money/category-icon'

import { transactionFormOptions } from '../form-options/transaction-form-options'

export const TransactionFields = withForm({
  ...transactionFormOptions(),
  render: function Render({ form }) {
    const t = useTranslations('activity.edit')
    const tCat = useTranslations('categories')

    return (
      <div className="flex flex-col gap-5">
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

        <form.AppField name="note">
          {(field) => (
            <field.TextArea
              label={t('note.label')}
              maxLength={140}
              placeholder={t('note.placeholder')}
              rows={3}
            />
          )}
        </form.AppField>
      </div>
    )
  }
})
