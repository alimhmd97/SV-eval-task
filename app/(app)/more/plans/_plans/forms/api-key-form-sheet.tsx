'use client'

import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import { saveApiKeyMutationOptions } from '@/query/me'

import { apiFormValidation, useAppForm } from '@/components/form'
import { BottomSheet } from '@/components/sheets/bottom-sheet'

import {
  apiKeyFormOptions,
  apiKeyFormSchema
} from '../form-options/api-key-form-options'

/** BYOK: paste an OpenRouter key. Saving switches the plan to BYOK. */
export function ApiKeyFormSheet({
  onOpenChange,
  open
}: {
  onOpenChange: (open: boolean) => void
  open: boolean
}) {
  const t = useTranslations('plans.byok.sheet')
  const tv = useTranslations('plans.byok.validation')
  const saveKey = useMutation(saveApiKeyMutationOptions)

  const form = useAppForm({
    ...apiKeyFormOptions,
    onSubmit: async ({ formApi, value }) => {
      const ok = await apiFormValidation(
        () => saveKey.mutateAsync({ apiKey: value.apiKey.trim() }),
        formApi
      )
      if (ok) {
        formApi.reset()
        onOpenChange(false)
      }
    },
    validators: { onChange: apiKeyFormSchema(tv) }
  })

  return (
    <BottomSheet
      description={t('desc')}
      onOpenChange={onOpenChange}
      open={open}
      title={t('title')}
    >
      <form
        className="flex flex-col gap-4 pt-2"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.AppField name="apiKey">
          {(field) => (
            <field.Input
              autoComplete="off"
              enterKeyHint="done"
              hint={t('hint')}
              label={t('label')}
              placeholder="sk-or-…"
              required
              type="password"
            />
          )}
        </form.AppField>
        <p className="text-[13px] text-muted-foreground">{t('security')}</p>
        <form.AppForm>
          <form.StickySubmitBar label={t('save')} />
        </form.AppForm>
      </form>
    </BottomSheet>
  )
}
