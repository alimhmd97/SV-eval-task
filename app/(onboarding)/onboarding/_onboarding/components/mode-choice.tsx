'use client'

import { Check, SlidersHorizontal, Sparkles } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { Mode } from '@/types/enums'

import { cn } from '@/utils'

const OPTIONS: { icon: typeof Sparkles; mode: Mode }[] = [
  { icon: Sparkles, mode: 'simple' },
  { icon: SlidersHorizontal, mode: 'detailed' }
]

/** Two big tappable cards instead of a radio list. */
export function ModeChoice({
  onChange,
  value
}: {
  onChange: (mode: Mode) => void
  value: Mode
}) {
  const t = useTranslations('onboarding.mode')

  return (
    <div className="flex flex-col gap-3" role="radiogroup">
      {OPTIONS.map(({ icon: Icon, mode }) => {
        const active = value === mode
        return (
          <button
            aria-checked={active}
            className={cn(
              'flex items-start gap-3 rounded-3xl border-2 bg-card p-5 text-start transition active:scale-[0.98]',
              active
                ? 'border-primary'
                : 'border-transparent ring-1 ring-border'
            )}
            key={mode}
            onClick={() => onChange(mode)}
            role="radio"
            type="button"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Icon className="size-6" />
            </span>
            <span className="flex flex-1 flex-col gap-1">
              <span className="text-[17px] font-semibold">
                {t(`${mode}.title`)}
              </span>
              <span className="text-sm text-muted-foreground">
                {t(`${mode}.desc`)}
              </span>
            </span>
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border'
              )}
            >
              {active && <Check className="size-4" />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
