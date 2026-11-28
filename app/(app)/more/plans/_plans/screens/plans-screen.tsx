'use client'

import { useQuery } from '@tanstack/react-query'
import { Check, KeyRound, Sparkles } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { getMeQuery } from '@/query/me'

import { PLANS } from '@/types/enums'

import { cn } from '@/utils'

import { ListGroup, ListRow } from '@/components/list/list-row'
import { ProgressBar } from '@/components/money/progress-bar'
import { Screen } from '@/components/shell/screen'

/** Read-only in Phase 1. Picker, BYOK key and fake payment are Phase 5. */
export function PlansScreen() {
  const t = useTranslations('plans')
  const tm = useTranslations('more')
  const { data: me } = useQuery(getMeQuery())

  return (
    <Screen backHref="/more" title={t('title')} transition="push">
      <div className="flex flex-col gap-5 px-4 pt-2">
        <ul className="flex flex-col gap-2">
          {PLANS.map((plan) => {
            const current = me?.plan === plan
            return (
              <li
                aria-current={current || undefined}
                className={cn(
                  'flex items-start gap-3 rounded-2xl border bg-card p-4',
                  current && 'border-primary ring-2 ring-primary/30'
                )}
                key={plan}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Sparkles className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold">
                    {t(`${plan}.name`)}
                  </p>
                  <p className="text-[13px] text-muted-foreground">
                    {t(`${plan}.desc`)}
                  </p>
                </div>
                {current && (
                  <span className="flex items-center gap-1 text-[12px] font-semibold text-primary">
                    <Check className="size-4" />
                    {t('current')}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
        <p className="px-1 text-[13px] text-muted-foreground">{t('note')}</p>

        {me && (
          <section className="rounded-2xl border bg-card p-4">
            <p className="text-sm font-medium">{tm('aiUsage.label')}</p>
            <p className="mt-1 text-[13px] text-muted-foreground tabular-nums">
              {tm('aiUsage.value', {
                cap: me.aiCap,
                used: me.aiCallsThisMonth
              })}
            </p>
            <ProgressBar
              className="mt-3 h-2.5"
              label={tm('aiUsage.label')}
              value={(me.aiCallsThisMonth / me.aiCap) * 100}
            />
          </section>
        )}

        <ListGroup>
          <ListRow
            disabled
            hint={tm('apiKey.none')}
            icon={<KeyRound />}
            label={tm('apiKey.label')}
          />
        </ListGroup>
      </div>
    </Screen>
  )
}
