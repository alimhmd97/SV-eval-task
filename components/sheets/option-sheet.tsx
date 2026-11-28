'use client'

import { Check } from 'lucide-react'

import { cn } from '@/utils'

import { BottomSheet } from './bottom-sheet'

export type SheetOption = {
  icon?: React.ReactNode
  label: string
  value: string
}

type Props = {
  onOpenChange: (open: boolean) => void
  onSelect: (value: string) => void
  open: boolean
  options: SheetOption[]
  title: string
  value?: string
}

/** Replaces <select>: a bottom sheet with a tappable option list. */
export function OptionSheet({
  onOpenChange,
  onSelect,
  open,
  options,
  title,
  value
}: Props) {
  return (
    <BottomSheet onOpenChange={onOpenChange} open={open} title={title}>
      <ul className="flex flex-col gap-1" role="listbox">
        {options.map((option) => {
          const selected = option.value === value
          return (
            <li key={option.value}>
              <button
                aria-selected={selected}
                className={cn(
                  'flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-start text-[15px] transition active:scale-[0.98] active:bg-muted',
                  selected && 'bg-accent font-medium text-accent-foreground'
                )}
                onClick={() => {
                  onSelect(option.value)
                  onOpenChange(false)
                }}
                role="option"
                type="button"
              >
                {option.icon}
                <span className="flex-1">{option.label}</span>
                {selected && <Check className="size-5" />}
              </button>
            </li>
          )
        })}
      </ul>
    </BottomSheet>
  )
}
