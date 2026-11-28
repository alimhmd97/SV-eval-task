'use client'

import { useState } from 'react'

import { useQuery } from '@tanstack/react-query'
import { CalendarCheck, Pencil, PiggyBank, Plus, Wallet } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import {
  type Bill,
  getBillsQuery,
  getBillSuggestionsQuery
} from '@/query/bills'
import { type Budget, getBudgetsQuery } from '@/query/budgets'
import { getGoalsQuery, type Goal } from '@/query/goals'
import { getHomeSummaryQuery } from '@/query/me'

import { useCloseOnHide } from '@/hooks/use-close-on-hide'
import { useMode } from '@/hooks/use-mode'

import { formatEGP } from '@/utils'

import { EmptyState } from '@/components/list/empty-state'
import { ListError } from '@/components/list/list-error'
import { CardSkeleton } from '@/components/list/list-skeleton'
import { PullToRefresh } from '@/components/list/pull-to-refresh'
import { SectionTitle } from '@/components/list/section-title'
import { BillCard } from '@/components/money/bill-card'
import { BillSuggestionCard } from '@/components/money/bill-suggestion-card'
import { BudgetCard } from '@/components/money/budget-card'
import { ProgressBar } from '@/components/money/progress-bar'
import { Screen } from '@/components/shell/screen'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import { GoalCard } from '../components/goal-card'
import { BillFormSheet } from '../forms/bill-form-sheet'
import { BudgetFormSheet } from '../forms/budget-form-sheet'
import { GoalFormSheet } from '../forms/goal-form-sheet'

type GoalSheet = { goal?: Goal; open: boolean }
type BudgetSheet = { budget?: Budget; open: boolean }
type BillSheet = { bill?: Bill; nonce: number; open: boolean }

export function GoalsScreen() {
  const t = useTranslations('goals')
  const locale = useLocale()
  const { isDetailed } = useMode()
  const goals = useQuery(getGoalsQuery())
  const budgets = useQuery({ ...getBudgetsQuery(), enabled: isDetailed })
  const bills = useQuery(getBillsQuery())
  const summary = useQuery({ ...getHomeSummaryQuery(), enabled: !isDetailed })
  const [goalSheet, setGoalSheet] = useState<GoalSheet>({ open: false })
  const [budgetSheet, setBudgetSheet] = useState<BudgetSheet>({ open: false })
  const suggestions = useQuery(getBillSuggestionsQuery())
  // `nonce` remounts the add form so it starts empty each time
  const [billSheet, setBillSheet] = useState<BillSheet>({
    nonce: 0,
    open: false
  })

  useCloseOnHide(() => {
    setGoalSheet((s) => ({ ...s, open: false }))
    setBudgetSheet((s) => ({ ...s, open: false }))
    setBillSheet((s) => ({ ...s, open: false }))
  })

  const refetchAll = () =>
    Promise.all([
      goals.refetch(),
      bills.refetch(),
      suggestions.refetch(),
      isDetailed ? budgets.refetch() : summary.refetch()
    ])

  const month = summary.data?.month

  return (
    <Screen title={t('title')}>
      <PullToRefresh onRefresh={refetchAll}>
        <div className="flex flex-col gap-4 px-4 pt-1">
          {/* Savings goal */}
          {goals.isPending ? (
            <Skeleton className="h-52 w-full rounded-3xl" />
          ) : goals.error && !goals.data ? (
            <ListError onRetry={goals.refetch} />
          ) : goals.data?.length ? (
            goals.data.map((g) => (
              <GoalCard
                goal={g}
                key={g.id}
                onEdit={() => setGoalSheet({ goal: g, open: true })}
              />
            ))
          ) : (
            <EmptyState
              action={
                <Button onClick={() => setGoalSheet({ open: true })}>
                  <Plus />
                  {t('goal.create')}
                </Button>
              }
              className="py-8"
              icon={<PiggyBank />}
              text={t('goal.empty')}
            />
          )}

          {/* Budgets */}
          <section>
            <SectionTitle>
              {isDetailed ? t('budgets.title') : t('budgets.simpleTitle')}
            </SectionTitle>
            {isDetailed ? (
              budgets.isPending ? (
                <div className="flex flex-col gap-2">
                  <CardSkeleton chips={false} />
                  <CardSkeleton chips={false} />
                </div>
              ) : budgets.error && !budgets.data ? (
                <ListError onRetry={budgets.refetch} />
              ) : budgets.data?.length ? (
                <ul className="flex flex-col gap-2">
                  {budgets.data.map((b) => (
                    <li key={b.id}>
                      <BudgetCard
                        budget={b}
                        onEdit={(budget) =>
                          setBudgetSheet({ budget, open: true })
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  className="py-6"
                  icon={<Wallet />}
                  text={t('budgets.empty')}
                />
              )
            ) : !month ? (
              <Skeleton className="h-28 w-full rounded-2xl" />
            ) : (
              <button
                className="w-full rounded-2xl border bg-card p-4 text-start transition active:scale-[0.98] active:bg-muted"
                onClick={() => setBudgetSheet({ open: true })}
                type="button"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[22px] font-semibold tabular-nums">
                    {formatEGP(month.budgetPiastres, locale, { whole: true })}
                  </p>
                  <Pencil className="size-4 text-muted-foreground" />
                </div>
                <ProgressBar
                  className="mt-3 h-2.5"
                  label={t('budgets.simpleTitle')}
                  tone={month.state}
                  value={
                    month.budgetPiastres
                      ? (month.spentPiastres / month.budgetPiastres) * 100
                      : 0
                  }
                />
                <p className="mt-2 text-[13px] text-muted-foreground tabular-nums">
                  {t('budgets.of', {
                    limit: formatEGP(month.budgetPiastres, locale, {
                      whole: true
                    }),
                    spent: formatEGP(month.spentPiastres, locale, {
                      whole: true
                    })
                  })}
                  {' · '}
                  {t('budgets.simpleHint')}
                </p>
              </button>
            )}
          </section>

          {/* Bills */}
          <section>
            <SectionTitle
              action={
                <Button
                  className="-me-2 text-primary"
                  onClick={() =>
                    setBillSheet((s) => ({ nonce: s.nonce + 1, open: true }))
                  }
                  size="sm"
                  variant="ghost"
                >
                  <Plus />
                  {t('bills.add')}
                </Button>
              }
            >
              {t('bills.title')}
            </SectionTitle>
            {!!suggestions.data?.length && (
              <ul className="mb-2 flex flex-col gap-2">
                {suggestions.data.map((b) => (
                  <li key={b.id}>
                    <BillSuggestionCard bill={b} />
                  </li>
                ))}
              </ul>
            )}
            {bills.isPending ? (
              <div className="flex flex-col gap-2">
                <CardSkeleton chips={false} />
                <CardSkeleton chips={false} />
              </div>
            ) : bills.error && !bills.data ? (
              <ListError onRetry={bills.refetch} />
            ) : bills.data?.length ? (
              <ul className="flex flex-col gap-2">
                {bills.data.map((b) => (
                  <li key={b.id}>
                    <BillCard
                      bill={b}
                      onOpen={(bill) =>
                        setBillSheet((s) => ({ ...s, bill, open: true }))
                      }
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                className="py-6"
                icon={<CalendarCheck />}
                text={t('bills.empty')}
              />
            )}
          </section>
        </div>
      </PullToRefresh>

      <GoalFormSheet
        goal={goalSheet.goal}
        key={
          goalSheet.goal
            ? `${goalSheet.goal.id}-${goalSheet.goal.savedPiastres}-${goalSheet.goal.targetPiastres}-${goalSheet.goal.targetDate}`
            : 'new'
        }
        onOpenChange={(open) => setGoalSheet((s) => ({ ...s, open }))}
        open={goalSheet.open}
      />
      <BudgetFormSheet
        budget={budgetSheet.budget}
        key={`${budgetSheet.budget?.id ?? 'monthly'}-${budgetSheet.budget?.monthlyLimitPiastres ?? month?.budgetPiastres}`}
        monthlyPiastres={month?.budgetPiastres}
        onOpenChange={(open) => setBudgetSheet((s) => ({ ...s, open }))}
        open={budgetSheet.open}
      />
      <BillFormSheet
        bill={billSheet.bill}
        key={
          billSheet.bill
            ? `${billSheet.bill.id}-${billSheet.bill.usualAmountPiastres}-${billSheet.bill.dayOfMonth}-${billSheet.bill.category}`
            : `new-${billSheet.nonce}`
        }
        onOpenChange={(open) => setBillSheet((s) => ({ ...s, open }))}
        open={billSheet.open}
      />
    </Screen>
  )
}
