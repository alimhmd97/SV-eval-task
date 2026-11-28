import { cn } from '@/utils'

import { Label } from '@/components/ui/label'

import type { AnyFieldApi } from '@tanstack/react-form-nextjs'

export const isFieldInvalid = (field: AnyFieldApi) =>
  field.state.meta.isTouched && field.state.meta.errors.length > 0

const messageOf = (error: unknown) =>
  typeof error === 'string'
    ? error
    : error && typeof error === 'object' && 'message' in error
      ? String(error.message)
      : null

/** Scroll the focused field to the middle so the keyboard never covers it. */
export const scrollFieldIntoView = (el: HTMLElement) =>
  setTimeout(
    () => el.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    250
  )

export const FieldWrapper = ({
  children,
  className,
  field,
  hint,
  label,
  required
}: React.PropsWithChildren<{
  className?: string
  field: AnyFieldApi
  hint?: React.ReactNode
  label?: React.ReactNode
  required?: boolean
}>) => {
  const invalid = isFieldInvalid(field)
  const error = messageOf(field.state.meta.errors[0])

  return (
    <div
      className={cn('flex flex-col gap-1.5', className)}
      data-invalid={invalid || undefined}
    >
      {label && (
        <Label
          className={cn('text-sm font-medium', invalid && 'text-destructive')}
          htmlFor={field.name}
        >
          {label}
          {required && <span className="ms-0.5 text-destructive">*</span>}
        </Label>
      )}
      {children}
      {invalid && error ? (
        <p className="text-[13px] text-destructive" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-[13px] text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}
