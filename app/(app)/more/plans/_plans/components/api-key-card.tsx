'use client'

import { useState } from 'react'

import { useMutation } from '@tanstack/react-query'
import { KeyRound } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { type Me, removeApiKeyMutationOptions } from '@/query/me'

import { ConfirmSheet } from '@/components/sheets/confirm-sheet'
import { Button } from '@/components/ui/button'

import { ApiKeyFormSheet } from '../forms/api-key-form-sheet'

/** BYOK key: add / replace / remove. Shows the masked key when one is active. */
export function ApiKeyCard({ me }: { me: Me }) {
  const t = useTranslations('plans.byok')
  const tm = useTranslations('more.apiKey')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)
  const removeKey = useMutation(removeApiKeyMutationOptions)

  const active = me.hasApiKey && !me.apiKeyNeedsReentry && me.apiKeyLast4

  return (
    <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted [&_svg]:size-5">
          <KeyRound />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium">{tm('label')}</p>
          <p className="truncate text-[13px] text-muted-foreground" dir="ltr">
            {active
              ? t('saved', { masked: `…${me.apiKeyLast4}` })
              : tm('none')}
          </p>
        </div>
      </div>

      {me.apiKeyNeedsReentry && (
        <p className="rounded-xl bg-warning/15 p-3 text-[13px] text-amber-700 dark:text-warning">
          {t('reentry')}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Button onClick={() => setSheetOpen(true)} size="lg">
          {t('cta')}
        </Button>
        {me.hasApiKey && (
          <Button
            onClick={() => setConfirmRemove(true)}
            size="lg"
            variant="ghost"
          >
            {t('remove')}
          </Button>
        )}
      </div>

      <ApiKeyFormSheet onOpenChange={setSheetOpen} open={sheetOpen} />
      <ConfirmSheet
        confirmLabel={t('removeConfirm.confirm')}
        description={t('removeConfirm.description')}
        onConfirm={() => removeKey.mutate()}
        onOpenChange={setConfirmRemove}
        open={confirmRemove}
        title={t('removeConfirm.title')}
        tone="danger"
      />
    </section>
  )
}
