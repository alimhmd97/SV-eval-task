# Forms

TanStack Form + Zod, same structure as our admin dashboard: `useAppForm` (from `createFormHook`), field components read `useFieldContext`, reusable groups with `withForm`, schema + defaults in `form-options/`, API errors mapped back with `apiFormValidation`. Mobile changes: one column, sticky bottom submit, pickers open as bottom sheets.

## 1. Form hook — `components/form/form.tsx`

Register only the fields this app needs.

```tsx
'use client'

import {
  createFormHook,
  createFormHookContexts
} from '@tanstack/react-form-nextjs'

import { DateSheetPicker } from './date-sheet-picker-field'
import { Input } from './input-field'
import { MoneyInput } from './money-input-field'
import { SegmentedControl } from './segmented-control-field'
import { SheetSelect } from './sheet-select-field'
import { StickySubmitBar } from './sticky-submit-bar'
import { SubmitButton } from './submit-button-field'
import { Switch } from './switch-field'
import { TextArea } from './text-area-field'

export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts()

export const { useAppForm, withFieldGroup, withForm } = createFormHook({
  fieldComponents: {
    DateSheetPicker, // date picker inside a bottom sheet
    Input,
    MoneyInput, // inputMode="decimal", EGP addon, formats on blur
    SegmentedControl, // ≤ 4 options, e.g. Simple / Detailed
    SheetSelect, // replaces <select>: tap → bottom sheet list
    Switch,
    TextArea
  },
  fieldContext,
  formComponents: { StickySubmitBar, SubmitButton },
  formContext
})
```

```ts
// components/form/index.ts
export * from './form'
export * from './api-form-validation'
```

## 2. Field wrapper + a field (copy of dashboard pattern)

```tsx
// components/form/field-wrapper.tsx
import { AnyFieldApi } from '@tanstack/react-form-nextjs'

import { cn } from '@/utils'

import { Label } from '@/components/ui/label'

export const isFieldInvalid = (field: AnyFieldApi) =>
  field.state.meta.isTouched && field.state.meta.errors.length > 0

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
  const error = field.state.meta.errors[0]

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
          {required && <span className="text-destructive ms-0.5">*</span>}
        </Label>
      )}
      {children}
      {invalid ? (
        <p className="text-destructive text-[13px]" role="alert">
          {typeof error === 'string' ? error : error?.message}
        </p>
      ) : (
        hint && <p className="text-muted-foreground text-[13px]">{hint}</p>
      )}
    </div>
  )
}
```

```tsx
// components/form/money-input-field.tsx
'use client'

import { useLocale } from 'next-intl'

import { cn } from '@/utils'

import { Input as BaseInput } from '@/components/ui/input'

import { FieldWrapper, isFieldInvalid } from './field-wrapper'
import { useFieldContext } from './form'

type Props = { hint?: string; label: string; required?: boolean }

export const MoneyInput = ({ hint, label, required }: Props) => {
  const field = useFieldContext<string>()
  const locale = useLocale()
  const invalid = isFieldInvalid(field)

  return (
    <FieldWrapper field={field} hint={hint} label={label} required={required}>
      <div className="relative">
        <BaseInput
          aria-invalid={invalid || undefined}
          className={cn('h-12 pe-14 text-base tabular-nums')} // ≥16px: no iOS zoom
          enterKeyHint="done"
          id={field.name}
          inputMode="decimal"
          name={field.name}
          onBlur={field.handleBlur}
          onChange={(e) =>
            field.handleChange(e.target.value.replace(/[^\d.]/g, ''))
          }
          onFocus={(e) =>
            e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
          value={field.state.value ?? ''}
        />
        <span className="text-muted-foreground pointer-events-none absolute inset-y-0 end-4 flex items-center text-sm">
          {locale === 'ar' ? 'ج.م' : 'EGP'}
        </span>
      </div>
    </FieldWrapper>
  )
}
```

## 3. Sticky submit bar (mobile replacement for header buttons)

```tsx
// components/form/sticky-submit-bar.tsx
'use client'

import { useFormContext } from './form'
import { SubmitButton } from './submit-button-field'

export const StickySubmitBar = ({ label }: { label: string }) => {
  useFormContext()
  return (
    <div className="bg-background/95 sticky bottom-0 z-10 -mx-4 border-t px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur">
      <SubmitButton className="h-12 w-full text-base">{label}</SubmitButton>
    </div>
  )
}
```

`SubmitButton` = the dashboard one: subscribes to `isSubmitting / isTouched / canSubmit`, disables until touched (`requireTouched`, default true), shows a spinner while submitting, calls `form.handleSubmit()` then scrolls to the first `[data-invalid]` field. It is `type="button"`; Enter in a field submits through the `<form onSubmit>`.

**Money fields** are strings with thousands separators after blur (`1,250`). Always convert with `egpToPiastres()` from `utils/formatters` (strips commas) — never `Number(value)`.

## 4. Form options — schema + defaults

```ts
// app/(app)/goals/_goals/form-options/goal-form-options.ts
import { formOptions } from '@tanstack/react-form-nextjs'
import { z } from 'zod'

import type { Goal } from '@/query/goals'

export const goalFormSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().trim().min(1, { message: t('nameRequired') }),
    targetDate: z.string().min(1, { message: t('dateRequired') }),
    targetEgp: z
      .string()
      .refine((v) => egpToPiastres(v) > 0, { message: t('amountRequired') })
  })

export type GoalFormValues = z.infer<ReturnType<typeof goalFormSchema>>

export const GOAL_DEFAULTS: GoalFormValues = {
  name: '',
  targetDate: '',
  targetEgp: ''
}

export const goalFormOptions = (goal?: Goal) =>
  formOptions({
    defaultValues: {
      name: goal?.name ?? GOAL_DEFAULTS.name,
      targetDate: goal?.targetDate?.slice(0, 10) ?? GOAL_DEFAULTS.targetDate,
      targetEgp: goal
        ? String(goal.targetPiastres / 100)
        : GOAL_DEFAULTS.targetEgp
    } as GoalFormValues
  })
```

## 5. Field group with `withForm`

```tsx
// app/(app)/goals/_goals/forms/goal-fields.tsx
'use client'

import { useTranslations } from 'next-intl'

import { withForm } from '@/components/form'

import { goalFormOptions } from '../form-options/goal-form-options'

export const GoalFields = withForm({
  ...goalFormOptions(),
  render: function Render({ form }) {
    const t = useTranslations('goals.form')

    return (
      <div className="flex flex-col gap-5">
        <form.AppField name="name">
          {(field) => (
            <field.Input
              enterKeyHint="next"
              label={t('name.label')}
              placeholder={t('name.placeholder')}
              required
            />
          )}
        </form.AppField>

        <form.AppField name="targetEgp">
          {(field) => <field.MoneyInput label={t('target.label')} required />}
        </form.AppField>

        <form.AppField name="targetDate">
          {(field) => (
            <field.DateSheetPicker label={t('date.label')} required />
          )}
        </form.AppField>
      </div>
    )
  }
})
```

## 6. The form — inside a bottom sheet

```tsx
// app/(app)/goals/_goals/forms/goal-form-sheet.tsx
'use client'

import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import {
  createGoalMutationOptions,
  type Goal,
  updateGoalMutationOptions
} from '@/query/goals'

import { apiFormValidation, useAppForm } from '@/components/form'
import { BottomSheet } from '@/components/sheets/bottom-sheet'

import { goalFormOptions, goalFormSchema } from '../form-options/goal-form-options'
import { GoalFields } from './goal-fields'

type Props = {
  goal?: Goal
  onOpenChange: (open: boolean) => void
  open: boolean
}

export function GoalFormSheet({ goal, onOpenChange, open }: Props) {
  const t = useTranslations('goals.form')
  const tv = useTranslations('goals.form.validation')
  const create = useMutation(createGoalMutationOptions)
  const update = useMutation(updateGoalMutationOptions)

  const form = useAppForm({
    ...goalFormOptions(goal),
    onSubmit: async ({ formApi, value }) => {
      const body = {
        name: value.name,
        targetDate: value.targetDate,
        targetPiastres: egpToPiastres(value.targetEgp)
      }
      const ok = await apiFormValidation(
        () =>
          goal
            ? update.mutateAsync({ ...body, id: goal.id })
            : create.mutateAsync(body),
        formApi
      )
      if (ok) onOpenChange(false)
    },
    validators: { onChange: goalFormSchema(tv) }
  })

  return (
    <BottomSheet
      onOpenChange={onOpenChange}
      open={open}
      title={goal ? t('editTitle') : t('createTitle')}
    >
      <form
        className="flex flex-col gap-6 px-4 pt-2"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <GoalFields form={form} />
        <form.AppForm>
          <form.StickySubmitBar label={goal ? t('save') : t('create')} />
        </form.AppForm>
      </form>
    </BottomSheet>
  )
}
```

## 7. API errors → fields (from the dashboard `utils/form.ts`)

```ts
// components/form/api-form-validation.ts
import type { AnyFormApi } from '@tanstack/react-form-nextjs'
import type { AxiosError } from 'axios'

export const apiFormValidation = async (
  mutationFn: () => Promise<unknown>,
  formApi: AnyFormApi,
  /** API field → form field, e.g. { targetPiastres: 'targetEgp' } */
  fieldMap: Record<string, string> = {}
) => {
  formApi.setErrorMap({ onSubmit: undefined })
  try {
    await mutationFn()
    return true
  } catch (error) {
    const errors = (error as AxiosError<API>)?.response?.data?.errors
    if (errors) {
      const fields = Object.fromEntries(
        Object.entries(errors).map(([k, v]) => [fieldMap[k] ?? k, v.join(', ')])
      )
      formApi.setErrorMap({ onSubmit: { fields } })
    }
    return false
  }
}
```

The MutationCache already toasts the error, so the form only marks fields.

## Rules

- Schemas are factories that take a translator: `schema(t)`, so messages are bilingual.
- Money is typed as a string in the form, converted to piastres on submit.
- Short forms (≤ 4 fields) → bottom sheet. Longer → full-screen page with steps; never one long scroll.
- Primary action is always the sticky bottom bar; Cancel is the sheet's drag-down or a back arrow.
- Every field has a label (no placeholder-only fields).
