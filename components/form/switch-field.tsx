'use client'

import { Switch as BaseSwitch } from '@/components/ui/switch'

import { FieldWrapper } from './field-wrapper'
import { useFieldContext } from './form'

export const Switch = ({ hint, label }: { hint?: string; label: string }) => {
  const field = useFieldContext<boolean>()

  return (
    <FieldWrapper field={field} hint={hint}>
      <label
        className="flex min-h-12 items-center justify-between gap-3"
        htmlFor={field.name}
      >
        <span className="text-[15px] font-medium">{label}</span>
        <BaseSwitch
          checked={!!field.state.value}
          id={field.name}
          onBlur={field.handleBlur}
          onCheckedChange={(checked) => field.handleChange(checked)}
        />
      </label>
    </FieldWrapper>
  )
}
