'use client'

import { Input as BaseInput } from '@/components/ui/input'

import {
  FieldWrapper,
  isFieldInvalid,
  scrollFieldIntoView
} from './field-wrapper'
import { useFieldContext } from './form'

type Props = Pick<
  React.ComponentProps<'input'>,
  | 'autoComplete'
  | 'enterKeyHint'
  | 'inputMode'
  | 'maxLength'
  | 'placeholder'
  | 'type'
> & { hint?: string; label: string; required?: boolean }

export const Input = ({ hint, label, required, ...inputProps }: Props) => {
  const field = useFieldContext<string>()
  const invalid = isFieldInvalid(field)

  return (
    <FieldWrapper field={field} hint={hint} label={label} required={required}>
      <BaseInput
        aria-invalid={invalid || undefined}
        id={field.name}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        onFocus={(e) => scrollFieldIntoView(e.currentTarget)}
        value={field.state.value ?? ''}
        {...inputProps}
      />
    </FieldWrapper>
  )
}
