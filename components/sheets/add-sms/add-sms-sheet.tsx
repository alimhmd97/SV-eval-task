'use client'

import { useState } from 'react'

import { useMutation } from '@tanstack/react-query'
import { Download, FileJson, LoaderCircle, Sparkles } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { buildSampleSmsFile } from '@/lib/sms/sample-file'
import { randomSms } from '@/lib/sms/templates'

import { parseSmsMutationOptions, type ParseSmsResult } from '@/query/sms'

import { haptic } from '@/hooks/use-haptic'

import { useBannerStore } from '@/stores/banner-store'
import { useUiStore } from '@/stores/ui-store'

import { formatTime } from '@/utils'

import { apiFormValidation, useAppForm } from '@/components/form'
import { Amount } from '@/components/money/amount'
import { BillSuggestionCard } from '@/components/money/bill-suggestion-card'
import { CategoryIcon } from '@/components/money/category-icon'
import { TagChip } from '@/components/money/tag-chip'
import { BottomSheet } from '@/components/sheets/bottom-sheet'
import { Button } from '@/components/ui/button'

import {
  addSmsFormOptions,
  addSmsFormSchema,
  parseSmsFile,
  splitMessages
} from './add-sms-form-options'

/** Paste box, import list, and "Simulate incoming SMS". Opened from anywhere. */
export function AddSmsSheet() {
  const t = useTranslations('sms')
  const tv = useTranslations('sms.validation')
  const tCat = useTranslations('categories')
  const locale = useLocale()
  const open = useUiStore((s) => s.addSmsOpen)
  const setOpen = useUiStore((s) => s.setAddSmsOpen)
  const parse = useMutation(parseSmsMutationOptions)
  const [result, setResult] = useState<ParseSmsResult | null>(null)
  const [importing, setImporting] = useState(false)
  const pushBanners = useBannerStore((s) => s.push)

  /** Show the result inline and "push" the alerts the real app would send. */
  const showResult = (data?: ParseSmsResult) => {
    setResult(data ?? null)
    if (data?.notifications.length) pushBanners(...data.notifications)
  }

  const form = useAppForm({
    ...addSmsFormOptions(),
    onSubmit: async ({ formApi, value }) => {
      const ok = await apiFormValidation(async () => {
        const res = await parse.mutateAsync({ messages: splitMessages(value) })
        showResult(res.data)
      }, formApi)
      if (ok) {
        haptic()
        formApi.reset({ ...value, text: '' })
      }
    },
    validators: { onSubmit: addSmsFormSchema(tv) }
  })

  const simulate = async () => {
    const res = await parse.mutateAsync({ messages: [randomSms()] })
    haptic()
    showResult(res.data)
  }

  const downloadSampleSmsFile = () => {
    const json = JSON.stringify(buildSampleSmsFile(), null, 2)
    const url = URL.createObjectURL(
      new Blob([json], { type: 'application/json' })
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'sample-sms.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const importFile = async (file: File) => {
    const messages = parseSmsFile(await file.text())
    if (!messages) return toast.error(t('file.invalid'))
    setResult(null)
    setImporting(true)
    try {
      const res = await parse.mutateAsync({ messages })
      haptic()
      showResult(res.data)
    } finally {
      setImporting(false)
    }
  }

  return (
    <BottomSheet
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setResult(null)
      }}
      open={open}
      title={t('title')}
    >
      <div className="flex flex-col gap-5">
        <Button
          className="h-auto min-h-14 justify-start gap-3 py-3 text-start"
          disabled={parse.isPending}
          onClick={simulate}
          variant="secondary"
        >
          <Sparkles className="size-6 text-primary" />
          <span className="flex flex-col items-start">
            <span>{t('simulate')}</span>
            <span className="text-[13px] font-normal whitespace-normal text-muted-foreground">
              {t('simulateHint')}
            </span>
          </span>
        </Button>

        <label
          aria-busy={importing}
          className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border bg-card px-4 py-3 transition active:scale-[0.98] active:bg-muted aria-busy:cursor-wait aria-busy:opacity-70"
        >
          {importing ? (
            <LoaderCircle className="size-6 shrink-0 animate-spin text-primary" />
          ) : (
            <FileJson className="size-6 shrink-0 text-primary" />
          )}
          <span aria-live="polite" className="flex flex-col">
            <span className="text-[15px] font-semibold">
              {t(importing ? 'file.importing' : 'file.button')}
            </span>
            <span className="text-[13px] text-muted-foreground">
              {t(importing ? 'file.importingHint' : 'file.hint')}
            </span>
          </span>
          <input
            accept="application/json,.json"
            className="sr-only"
            disabled={parse.isPending}
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) importFile(file)
            }}
            type="file"
          />
        </label>
        <button
          className="-mt-3 flex min-h-11 items-center gap-2 self-start px-1 text-[14px] font-medium text-primary"
          onClick={downloadSampleSmsFile}
          type="button"
        >
          <Download className="size-4" />
          {t('file.sample')}
        </button>

        {result && (
          <section aria-live="polite" className="flex flex-col gap-2">
            <p className="text-sm font-medium">
              {t('result.added', { count: result.created.length })}
              {result.created.length > 0 && (
                <span className="mt-0.5 flex items-center gap-1 text-[13px] font-normal text-muted-foreground">
                  {result.taggedBy !== 'rules' && (
                    <Sparkles className="size-3.5 text-primary" />
                  )}
                  {t(`result.taggedBy.${result.taggedBy}`)}
                </span>
              )}
              {result.aiFallback && (
                <span className="block text-[13px] font-normal text-amber-700 dark:text-warning">
                  {t('result.aiFallback')}
                </span>
              )}
              {result.ignored > 0 && (
                <span className="block text-[13px] font-normal text-muted-foreground">
                  {t('result.ignored', { count: result.ignored })}
                </span>
              )}
            </p>
            {result.billSuggestions.map((bill) => (
              <BillSuggestionCard
                bill={bill}
                key={bill.id}
                onDone={() =>
                  setResult(
                    (r) =>
                      r && {
                        ...r,
                        billSuggestions: r.billSuggestions.filter(
                          (b) => b.id !== bill.id
                        )
                      }
                  )
                }
              />
            ))}
            <ul className="flex flex-col gap-2">
              {result.created.slice(0, 5).map((tx) => (
                <li
                  className="flex items-start gap-3 rounded-2xl border bg-card p-3"
                  key={tx.id}
                >
                  <CategoryIcon
                    category={tx.category}
                    className="size-9 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[15px] font-semibold">
                        {tx.merchant}
                      </p>
                      <Amount
                        className="text-[15px] font-semibold"
                        direction={tx.direction}
                        piastres={tx.amountPiastres}
                      />
                    </div>
                    <p className="text-[13px] text-muted-foreground">
                      {tCat(tx.category as never)} ·{' '}
                      {formatTime(tx.occurredAt, locale)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <TagChip kind="action" value={tx.actionTag} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <form.AppField name="mode">
            {(field) => (
              <field.SegmentedControl
                options={[
                  { label: t('tabs.paste'), value: 'paste' },
                  { label: t('tabs.import'), value: 'import' }
                ]}
              />
            )}
          </form.AppField>

          <form.Subscribe selector={(s) => s.values.mode}>
            {(mode) => (
              <form.AppField name="text">
                {(field) => (
                  <field.TextArea
                    dir="auto"
                    hint={mode === 'paste' ? t('paste.hint') : t('import.hint')}
                    label={
                      mode === 'paste' ? t('paste.label') : t('import.label')
                    }
                    placeholder={t('paste.placeholder')}
                    rows={mode === 'paste' ? 4 : 8}
                  />
                )}
              </form.AppField>
            )}
          </form.Subscribe>

          <form.Subscribe selector={(s) => s.values.mode}>
            {(mode) => (
              <form.AppForm>
                <form.StickySubmitBar
                  label={
                    mode === 'paste' ? t('paste.submit') : t('import.submit')
                  }
                />
              </form.AppForm>
            )}
          </form.Subscribe>
        </form>
      </div>
    </BottomSheet>
  )
}
