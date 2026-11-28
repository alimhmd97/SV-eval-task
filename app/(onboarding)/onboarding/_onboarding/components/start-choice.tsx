'use client'

import { Check, Database, FilePlus2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { StartData } from '@/query/demo'

import { cn } from '@/utils'

const OPTIONS: { icon: typeof Database; value: StartData }[] = [
  { icon: Database, value: 'demo' },
  { icon: FilePlus2, value: 'empty' }
]

/** Step 1: explore with the demo data, or start from scratch (empty account). */
export function StartChoice({
  onChange,
  value
}: {
  onChange: (value: StartData) => void
  value: StartData
}) {
  const t = useTranslations('onboarding.start')

  return (
    <div className="flex flex-col gap-3" role="radiogroup">
      {OPTIONS.map(({ icon: Icon, value: option }) => {
        const active = value === option
        return (
          <button
            aria-checked={active}
            className={cn(
              'flex items-start gap-3 rounded-3xl border-2 bg-card p-5 text-start transition active:scale-[0.98]',
              active
                ? 'border-primary'
                : 'border-transparent ring-1 ring-border'
            )}
            key={option}
            onClick={() => onChange(option)}
            role="radio"
            type="button"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Icon className="size-6" />
            </span>
            <span className="flex flex-1 flex-col gap-1">
              <span className="text-[17px] font-semibold">
                {t(`${option}.title`)}
              </span>
              <span className="text-sm text-muted-foreground">
                {t(`${option}.desc`)}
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
