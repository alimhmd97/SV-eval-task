'use client'

import { useQuery } from '@tanstack/react-query'
import { Lightbulb, Sparkles } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { getTipQuery } from '@/query/advisor'

import { Skeleton } from '@/components/ui/skeleton'

/**
 * Tip of the day: AI (byok / sub) or a rule-based tip from the user's own
 * numbers (free, or when the AI is unavailable). Cached per day.
 */
export function TipCard() {
  const t = useTranslations('home.tip')
  const tc = useTranslations('common')
  const tip = useQuery(getTipQuery())
  const ai = tip.data?.source === 'ai'

  return (
    <section className="rounded-3xl bg-accent p-5 text-accent-foreground">
      <div className="flex items-center gap-2">
        <Lightbulb className="size-5" />
        <h2 className="flex-1 text-sm font-semibold">{t('title')}</h2>
        {tip.data && (
          <span className="flex items-center gap-1 rounded-full bg-background/60 px-2 py-0.5 text-[11px] font-medium">
            {ai && <Sparkles className="size-3" />}
            {t(`source.${tip.data.source}`)}
          </span>
        )}
      </div>
      {tip.isPending ? (
        <div className="mt-3 flex flex-col gap-2">
          <Skeleton className="h-4 w-full bg-background/50" />
          <Skeleton className="h-4 w-2/3 bg-background/50" />
        </div>
      ) : tip.data ? (
        <>
          <p className="mt-2 text-[15px] leading-relaxed">{tip.data.text}</p>
          {tip.data.aiFallback && (
            <p className="mt-2 text-[12px] opacity-75">{t('aiFallback')}</p>
          )}
        </>
      ) : (
        <button
          className="mt-2 text-[14px] font-medium underline underline-offset-4"
          onClick={() => tip.refetch()}
          type="button"
        >
          {tc('retry')}
        </button>
      )}
    </section>
  )
}
