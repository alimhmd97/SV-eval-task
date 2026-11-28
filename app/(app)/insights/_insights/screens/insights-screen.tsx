'use client'

import { useQuery } from '@tanstack/react-query'
import { ChartPie } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { parseAsStringLiteral, useQueryState } from 'nuqs'

import { getInsightsQuery } from '@/query/insights'

import { useMode } from '@/hooks/use-mode'

import { Segmented } from '@/components/form/segmented-control-field'
import { EmptyState } from '@/components/list/empty-state'
import { ListError } from '@/components/list/list-error'
import { PullToRefresh } from '@/components/list/pull-to-refresh'
import { SectionTitle } from '@/components/list/section-title'
import { DailyBars } from '@/components/money/daily-bars'
import { Screen } from '@/components/shell/screen'
import { Skeleton } from '@/components/ui/skeleton'

import { CategoryDonut } from '../components/category-donut'
import { MonthCompare } from '../components/month-compare'
import { MonthSummaryCard } from '../components/month-summary-card'
import { TopMerchants } from '../components/top-merchants'

const RANGES = ['this', 'last'] as const

export function InsightsScreen() {
  const t = useTranslations('insights')
  const { isDetailed } = useMode()
  const [range, setRange] = useQueryState(
    'range',
    parseAsStringLiteral(RANGES).withDefault('this')
  )
  const query = useQuery(getInsightsQuery(range))
  const data = query.data

  return (
    <Screen
      subheader={
        <div className="px-4 py-2">
          <Segmented
            label={t('title')}
            onChange={setRange}
            options={RANGES.map((r) => ({ label: t(`range.${r}`), value: r }))}
            value={range}
          />
        </div>
      }
      title={t('title')}
    >
      <PullToRefresh onRefresh={query.refetch}>
        {query.isPending ? (
          <div aria-busy className="flex flex-col gap-4 px-4 pt-2">
            <Skeleton className="h-80 w-full rounded-3xl" />
            <Skeleton className="h-36 w-full rounded-3xl" />
            <Skeleton className="h-44 w-full rounded-3xl" />
          </div>
        ) : !data ? (
          <ListError message={query.error?.message} onRetry={query.refetch} />
        ) : !data.totalPiastres ? (
          <EmptyState icon={<ChartPie />} text={t('empty')} />
        ) : (
          <div className="flex flex-col gap-4 px-4 pt-2">
            {query.error && (
              <ListError className="mx-0" compact onRetry={query.refetch} />
            )}
            <MonthSummaryCard range={range} />
            <CategoryDonut
              kind={isDetailed ? 'categories' : 'buckets'}
              slices={isDetailed ? data.byCategory : data.byBucket}
              totalPiastres={data.totalPiastres}
            />
            <MonthCompare
              lastPiastres={data.compare.lastPiastres}
              thisPiastres={data.compare.thisPiastres}
            />
            <section>
              <SectionTitle>{t('trend.title')}</SectionTitle>
              <div className="rounded-3xl border bg-card p-4">
                <DailyBars data={data.daily} height={160} />
              </div>
            </section>
            <TopMerchants merchants={data.topMerchants} />
          </div>
        )}
      </PullToRefresh>
    </Screen>
  )
}
