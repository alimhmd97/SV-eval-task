'use client'

import { Textarea } from '@/components/ui/textarea'

import {
  FieldWrapper,
  isFieldInvalid,
  scrollFieldIntoView
} from './field-wrapper'
import { useFieldContext } from './form'

type Props = {
  className?: string
  dir?: 'auto' | 'ltr' | 'rtl'
  hint?: string
  label: string
  maxLength?: number
  placeholder?: string
  required?: boolean
  rows?: number
}

export const TextArea = ({
  className,
  dir,
  hint,
  label,
  maxLength,
  placeholder,
  required,
  rows = 4
}: Props) => {
  const field = useFieldContext<string>()
  const invalid = isFieldInvalid(field)

  return (
    <FieldWrapper field={field} hint={hint} label={label} required={required}>
      <Textarea
        aria-invalid={invalid || undefined}
        className={className}
        dir={dir}
        id={field.name}
        maxLength={maxLength}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        onFocus={(e) => scrollFieldIntoView(e.currentTarget)}
        placeholder={placeholder}
        rows={rows}
        value={field.state.value ?? ''}
      />
    </FieldWrapper>
  )
}
