'use client'

import { useQuery } from '@tanstack/react-query'
import { MessageSquarePlus } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { getHomeSummaryQuery, getMeQuery } from '@/query/me'

import { useMode } from '@/hooks/use-mode'

import { useUiStore } from '@/stores/ui-store'

import { ListError } from '@/components/list/list-error'
import { PullToRefresh } from '@/components/list/pull-to-refresh'
import { InboxBell } from '@/components/notifications/inbox-bell'
import { Screen } from '@/components/shell/screen'

import { AdvisorCta } from '../components/advisor-cta'
import { BudgetsPreview } from '../components/budgets-preview'
import { HomeSkeleton } from '../components/home-skeleton'
import { LatestAlerts } from '../components/latest-alerts'
import { PaceCard } from '../components/pace-card'
import { SavingsCard } from '../components/savings-card'
import { SpendingChart } from '../components/spending-chart'
import { TipCard } from '../components/tip-card'
import { UpcomingBills } from '../components/upcoming-bills'

export function HomeScreen() {
  const t = useTranslations('home')
  const { data: me } = useQuery(getMeQuery())
  const summary = useQuery(getHomeSummaryQuery())
  const { isDetailed } = useMode()
  const openAddSms = useUiStore((s) => s.setAddSmsOpen)
  const data = summary.data

  return (
    <Screen
      actions={
        <>
        <InboxBell />
        <button
          aria-label={t('addSms')}
          className="flex size-11 items-center justify-center rounded-full transition active:bg-muted"
          onClick={() => openAddSms(true)}
          type="button"
        >
          <MessageSquarePlus className="size-6" />
        </button>
        </>
      }
      title={me ? t('greeting', { name: me.name }) : t('title')}
    >
      <PullToRefresh onRefresh={summary.refetch}>
        {summary.isPending ? (
          <HomeSkeleton />
        ) : !data ? (
          <ListError
            message={summary.error?.message}
            onRetry={summary.refetch}
          />
        ) : (
          <div className="flex flex-col gap-4 px-4 pt-1">
            {summary.error && (
              <ListError className="mx-0" compact onRetry={summary.refetch} />
            )}
            <PaceCard month={data.month} />
            <SavingsCard goal={data.goal} />
            <TipCard />
            <AdvisorCta />
            {isDetailed && <BudgetsPreview budgets={data.budgets} />}
            {isDetailed && <SpendingChart daily={data.daily} />}
            <UpcomingBills bills={data.bills} />
            <LatestAlerts alerts={data.alerts} />
          </div>
        )}
      </PullToRefresh>
    </Screen>
  )
}
