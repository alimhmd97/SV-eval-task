'use client'

import { useQuery } from '@tanstack/react-query'
import { NotebookText, Sparkles } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { getMonthSummaryQuery } from '@/query/advisor'
import type { InsightsRange } from '@/query/insights'

import { Skeleton } from '@/components/ui/skeleton'

/**
 * Month summary: AI for AI plans, otherwise built from the user's numbers
 * (headline + up to 3 points). Follows the Insights range.
 */
export function MonthSummaryCard({ range }: { range: InsightsRange }) {
  const t = useTranslations('insights.summary')
  const tc = useTranslations('common')
  const summary = useQuery(getMonthSummaryQuery(range))
  const data = summary.data

  return (
    <section className="rounded-3xl border bg-card p-5">
      <div className="flex items-center gap-2">
        <NotebookText className="size-5 text-primary" />
        <h2 className="flex-1 text-sm font-medium text-muted-foreground">
          {t(range)}
        </h2>
        {data && (
          <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {data.source === 'ai' && <Sparkles className="size-3" />}
            {t(`source.${data.source}`)}
          </span>
        )}
      </div>

      {summary.isPending ? (
        <div aria-busy className="mt-3 flex flex-col gap-2">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : data ? (
        <>
          <p className="mt-2 text-[16px] leading-snug font-semibold">
            {data.headline}
          </p>
          {data.points.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1.5">
              {data.points.map((point) => (
                <li
                  className="flex gap-2 text-[14px] leading-relaxed text-muted-foreground"
                  key={point}
                >
                  <span
                    aria-hidden
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                  />
                  {point}
                </li>
              ))}
            </ul>
          )}
          {data.aiFallback && (
            <p className="mt-3 text-[12px] text-muted-foreground">
              {t('aiFallback')}
            </p>
          )}
        </>
      ) : (
        <button
          className="mt-2 text-[14px] font-medium text-primary underline underline-offset-4"
          onClick={() => summary.refetch()}
          type="button"
        >
          {tc('retry')}
        </button>
      )}
    </section>
  )
}
