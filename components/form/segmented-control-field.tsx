'use client'

import { cn } from '@/utils'

import { FieldWrapper } from './field-wrapper'
import { useFieldContext } from './form'

export type SegmentOption<T extends string = string> = {
  label: string
  value: T
}

/** Segmented control for ≤ 4 options. Usable outside forms too. */
export function Segmented<T extends string>({
  className,
  id,
  label,
  onChange,
  options,
  value
}: {
  className?: string
  id?: string
  label?: string
  onChange: (value: T) => void
  options: SegmentOption<T>[]
  value: T
}) {
  return (
    <div
      aria-label={label}
      className={cn('grid gap-1 rounded-xl bg-muted p-1', className)}
      id={id}
      role="radiogroup"
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`
      }}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            aria-checked={active}
            className={cn(
              'min-h-10 truncate rounded-lg px-2 text-sm font-medium transition active:scale-[0.97]',
              active
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground'
            )}
            key={option.value}
            onClick={() => onChange(option.value)}
            role="radio"
            type="button"
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export const SegmentedControl = ({
  hint,
  label,
  options
}: {
  hint?: string
  label?: string
  options: SegmentOption[]
}) => {
  const field = useFieldContext<string>()

  return (
    <FieldWrapper field={field} hint={hint} label={label}>
      <Segmented
        id={field.name}
        label={label}
        onChange={(value) => {
          field.handleChange(value)
          field.handleBlur()
        }}
        options={options}
        value={field.state.value}
      />
    </FieldWrapper>
  )
}
