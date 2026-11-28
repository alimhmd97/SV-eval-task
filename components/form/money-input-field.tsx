'use client'

import { useLocale } from 'next-intl'

import { cn, formatAmountInput } from '@/utils'

import { Input as BaseInput } from '@/components/ui/input'

import {
  FieldWrapper,
  isFieldInvalid,
  scrollFieldIntoView
} from './field-wrapper'
import { useFieldContext } from './form'

type Props = {
  autoFocus?: boolean
  enterKeyHint?: 'done' | 'next'
  hint?: string
  label: string
  required?: boolean
}

export const MoneyInput = ({
  autoFocus,
  enterKeyHint = 'done',
  hint,
  label,
  required
}: Props) => {
  const field = useFieldContext<string>()
  const locale = useLocale()
  const invalid = isFieldInvalid(field)

  return (
    <FieldWrapper field={field} hint={hint} label={label} required={required}>
      <div className="relative">
        <BaseInput
          aria-invalid={invalid || undefined}
          autoFocus={autoFocus}
          className={cn('h-12 pe-14 text-base tabular-nums')} // ≥16px: no iOS zoom
          dir="ltr"
          enterKeyHint={enterKeyHint}
          id={field.name}
          inputMode="decimal"
          name={field.name}
          onBlur={() => {
            field.handleChange(formatAmountInput(field.state.value ?? ''))
            field.handleBlur()
          }}
          onChange={(e) =>
            field.handleChange(e.target.value.replace(/[^\d.]/g, ''))
          }
          onFocus={(e) => {
            field.handleChange((field.state.value ?? '').replace(/,/g, ''))
            scrollFieldIntoView(e.currentTarget)
          }}
          value={field.state.value ?? ''}
        />
        <span className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-sm text-muted-foreground">
          {locale === 'ar' ? 'ج.م' : 'EGP'}
        </span>
      </div>
    </FieldWrapper>
  )
}
