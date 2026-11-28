'use client'

import { useTranslations } from 'next-intl'

import { withForm } from '@/components/form'

import { goalFormOptions } from '../form-options/goal-form-options'

export const GoalFields = withForm({
  ...goalFormOptions(),
  render: function Render({ form }) {
    const t = useTranslations('goals.form')

    return (
      <div className="flex flex-col gap-5">
        <form.AppField name="name">
          {(field) => (
            <field.Input
              enterKeyHint="next"
              label={t('name.label')}
              maxLength={60}
              placeholder={t('name.placeholder')}
              required
            />
          )}
        </form.AppField>

        <form.AppField name="targetEgp">
          {(field) => (
            <field.MoneyInput
              enterKeyHint="next"
              label={t('target.label')}
              required
            />
          )}
        </form.AppField>

        <form.AppField name="savedEgp">
          {(field) => <field.MoneyInput label={t('saved.label')} />}
        </form.AppField>

        <form.AppField name="targetDate">
          {(field) => (
            <field.DateSheetPicker label={t('date.label')} required />
          )}
        </form.AppField>
      </div>
    )
  }
})
