'use client'

import { useState } from 'react'

import { CalendarDays } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { cn, formatDate } from '@/utils'

import { BottomSheet } from '@/components/sheets/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Input as BaseInput } from '@/components/ui/input'

import { FieldWrapper, isFieldInvalid } from './field-wrapper'
import { useFieldContext } from './form'

const PRESETS = [
  { key: 'm3', months: 3 },
  { key: 'm6', months: 6 },
  { key: 'm12', months: 12 }
] as const

const inMonths = (months: number) => {
  const d = new Date()
  d.setMonth(d.getMonth() + months)
  return d.toISOString().slice(0, 10)
}

type Props = { hint?: string; label: string; required?: boolean }

/** Date field: tap → bottom sheet with presets and a native date input. */
export const DateSheetPicker = ({ hint, label, required }: Props) => {
  const field = useFieldContext<string>()
  const t = useTranslations('datePicker')
  const tc = useTranslations('common')
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const invalid = isFieldInvalid(field)
  const value = field.state.value

  return (
    <FieldWrapper field={field} hint={hint} label={label} required={required}>
      <button
        className={cn(
          'flex h-12 w-full items-center gap-3 rounded-xl border bg-card px-4 text-start text-base transition active:bg-muted',
          invalid && 'border-destructive'
        )}
        id={field.name}
        onClick={() => setOpen(true)}
        type="button"
      >
        <CalendarDays className="size-5 text-muted-foreground" />
        <span className={cn('flex-1', !value && 'text-muted-foreground')}>
          {value
            ? formatDate(`${value}T12:00:00Z`, locale, {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })
            : t('placeholder')}
        </span>
      </button>

      <BottomSheet
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) field.handleBlur()
        }}
        open={open}
        title={t('title')}
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-2">
            {PRESETS.map((preset) => {
              const date = inMonths(preset.months)
              return (
                <button
                  className={cn(
                    'min-h-11 rounded-xl border px-2 text-sm font-medium transition active:scale-[0.97]',
                    value === date &&
                      'border-primary bg-accent text-accent-foreground'
                  )}
                  key={preset.key}
                  onClick={() => {
                    field.handleChange(date)
                    setOpen(false)
                    field.handleBlur()
                  }}
                  type="button"
                >
                  {t(`presets.${preset.key}`)}
                </button>
              )
            })}
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t('custom')}
            <BaseInput
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => field.handleChange(e.target.value)}
              type="date"
              value={value ?? ''}
            />
          </label>
          <Button onClick={() => setOpen(false)} size="lg">
            {tc('done')}
          </Button>
        </div>
      </BottomSheet>
    </FieldWrapper>
  )
}
