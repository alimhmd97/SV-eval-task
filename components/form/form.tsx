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
