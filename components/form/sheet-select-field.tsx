'use client'

import { useState } from 'react'

import { ChevronDown } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/utils'

import { OptionSheet, type SheetOption } from '@/components/sheets/option-sheet'

import { FieldWrapper, isFieldInvalid } from './field-wrapper'
import { useFieldContext } from './form'

type Props = {
  hint?: string
  label: string
  options: SheetOption[]
  required?: boolean
  sheetTitle?: string
}

export const SheetSelect = ({
  hint,
  label,
  options,
  required,
  sheetTitle
}: Props) => {
  const field = useFieldContext<string>()
  const t = useTranslations('sheetSelect')
  const [open, setOpen] = useState(false)
  const invalid = isFieldInvalid(field)
  const selected = options.find((o) => o.value === field.state.value)

  return (
    <FieldWrapper field={field} hint={hint} label={label} required={required}>
      <button
        aria-haspopup="listbox"
        className={cn(
          'flex h-12 w-full items-center gap-3 rounded-xl border bg-card px-4 text-start text-base transition active:bg-muted',
          invalid && 'border-destructive'
        )}
        id={field.name}
        onClick={() => setOpen(true)}
        type="button"
      >
        {selected?.icon}
        <span
          className={cn(
            'flex-1 truncate',
            !selected && 'text-muted-foreground'
          )}
        >
          {selected?.label ?? t('placeholder')}
        </span>
        <ChevronDown className="size-5 text-muted-foreground" />
      </button>
      <OptionSheet
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) field.handleBlur()
        }}
        onSelect={(value) => field.handleChange(value)}
        open={open}
        options={options}
        title={sheetTitle ?? label}
        value={field.state.value}
      />
    </FieldWrapper>
  )
}
