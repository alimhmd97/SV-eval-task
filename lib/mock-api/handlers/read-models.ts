import { hasSessionApiKey } from '@/lib/ai/key-store'
import { billStatus } from '@/lib/finance/bills'
import { calculatePace } from '@/lib/finance/pace'
import { savingsProgress } from '@/lib/finance/savings'
import { visibleInMode } from '@/lib/notifications/catalog'

import type { Bill } from '@/query/bills'
import type { Budget, BudgetState } from '@/query/budgets'
import type { Goal } from '@/query/goals'
import type { Insights, InsightsRange } from '@/query/insights'
import type { HomeSummary, Me } from '@/query/me'
import type { Transaction } from '@/query/transactions'

import { cairoParts, daysInMonth, startOfCairoMonth } from '@/utils/dates'

import { dailyTotals, debitsBetween, sum, totalsBy } from './aggregates'
import { billStatusOf, isActiveBill } from './bills'

import type { Translator } from '../translator'
import type {
  BillRecord,
  DemoState,
  GoalRecord,
  TransactionRecord,
  UserRecord
} from '../types'

/** Subscription cap: 50 advisor questions a month (AI_SUB_CHAT_CAP). */
export const AI_CAP = 50

/**
 * The BYOK key itself lives in sessionStorage; after the tab closes the
 * record still says a key was saved, so the user is asked to enter it again.
 */
export function toMe(user: UserRecord): Me {
  const sessionKey = hasSessionApiKey()
  const { aiUsageMonth, ...rest } = user
  void aiUsageMonth // internal: not part of the API shape
  return {
    ...rest,
    aiCap: AI_CAP,
    aiEnabled: user.plan === 'sub' || (user.plan === 'byok' && sessionKey),
    apiKeyNeedsReentry: user.hasApiKey && !sessionKey,
    hasApiKey: user.hasApiKey && sessionKey
  }
}

/** AI tagging / advice run for `sub`, or `byok` with a key this session. */
export const aiOn = (user: UserRecord) =>
  user.plan === 'sub' || (user.plan === 'byok' && hasSessionApiKey())

/** Rule-tagger reasons are re-translated into the current language. */
export function toTransaction(
  row: TransactionRecord,
  t: Translator
): Transaction {
  const key = row.reasonKey ? (`tags.reasons.${row.reasonKey}` as const) : null
  return {
    actionTag: row.actionTag as Transaction['actionTag'],
    amountPiastres: row.amountPiastres,
    bucket: row.bucket as Transaction['bucket'],
    category: row.category,
    channel: row.channel as Transaction['channel'],
    costTag: row.costTag as Transaction['costTag'],
    direction: row.direction as Transaction['direction'],
    id: row.id,
    merchant: row.merchant,
    needTag: row.needTag as Transaction['needTag'],
    note: row.note,
    occurredAt: row.occurredAt,
    reason: key ? t(key, row.reasonParams as never) : row.reason,
    taggedBy: row.taggedBy ?? 'rules'
  }
}

export const toGoal = (row: GoalRecord, now = new Date()): Goal => ({
  ...row,
  ...savingsProgress({ ...row, targetDate: new Date(row.targetDate) }, now)
})

const budgetState = (percent: number): BudgetState =>
  percent >= 100 ? 'over' : percent >= 80 ? 'careful' : 'good'

export function listBudgets(state: DemoState, now = new Date()): Budget[] {
  const spent = new Map(
    totalsBy(
      debitsBetween(state.transactions, startOfCairoMonth(now)),
      'category'
    ).map((c) => [c.key, c.totalPiastres])
  )
  return state.budgets
    .map((b) => {
      const spentPiastres = spent.get(b.category) ?? 0
      const percent =
        b.monthlyLimitPiastres > 0
          ? Math.round((spentPiastres / b.monthlyLimitPiastres) * 100)
          : 0
      return { ...b, percent, spentPiastres, state: budgetState(percent) }
    })
    .sort((a, b) => b.percent - a.percent)
}

export function toBill(row: BillRecord, now = new Date()): Bill {
  const status = billStatus(
    {
      dayOfMonth: row.dayOfMonth,
      lastPaidAt: row.lastPaidAt ? new Date(row.lastPaidAt) : null
    },
    now
  )
  return {
    category: row.category,
    dayOfMonth: row.dayOfMonth,
    daysUntilDue: status.daysUntilDue,
    detected: row.detected,
    id: row.id,
    lastPaidAt: row.lastPaidAt,
    merchant: row.merchant,
    nextDueAt: status.nextDueAt.toISOString(),
    paidThisCycle: status.paidThisCycle,
    usualAmountPiastres: row.usualAmountPiastres
  }
}

/** Tracked bills, soonest due first. Suggestions are listed separately. */
export function listBills(state: DemoState, now = new Date()): Bill[] {
  return state.bills
    .filter(isActiveBill)
    .map((row) => toBill(row, now))
    .sort((a, b) => a.daysUntilDue - b.daysUntilDue)
}

/** Detected recurring payments waiting for "Add as bill" / "Not a bill". */
export const listBillSuggestions = (state: DemoState, now = new Date()) =>
  state.bills
    .filter((b) => billStatusOf(b) === 'suggested')
    .map((row) => toBill(row, now))

/** Newest first; Simple mode only shows "both" types. */
export const listNotifications = (state: DemoState, limit = 20) =>
  [...state.notifications]
    .filter((n) => visibleInMode(n.type, state.user.mode))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)

export function homeSummary(state: DemoState, now = new Date()): HomeSummary {
  const { user } = state
  const monthStart = startOfCairoMonth(now)
  const monthRows = debitsBetween(state.transactions, monthStart)
  const p = cairoParts(now)
  const totalDays = daysInMonth(p.year, p.month)
  const spentPiastres = sum(monthRows)
  const pace = calculatePace({
    budgetPiastres: user.monthlyBudgetPiastres,
    dayOfMonth: p.day,
    daysInMonth: totalDays,
    spentPiastres
  })
  // Rent is expected; "mostly on" should point at something the user can change
  const topCategory =
    totalsBy(monthRows, 'category').find((c) => c.key !== 'rent')?.key ?? null
  const goals = [...state.goals].sort((a, b) =>
    a.targetDate.localeCompare(b.targetDate)
  )

  return {
    bills: listBills(state, now)
      .filter((b) => !b.paidThisCycle)
      .slice(0, 3),
    budgets:
      user.mode === 'detailed' ? listBudgets(state, now).slice(0, 4) : [],
    // Whole calendar month (future days stay empty) — matches the pace card
    daily: dailyTotals(monthRows, monthStart, totalDays),
    goal: goals[0] ? toGoal(goals[0], now) : null,
    month: {
      budgetPiastres: user.monthlyBudgetPiastres,
      dayOfMonth: p.day,
      daysInMonth: totalDays,
      daysLeft: totalDays - p.day + 1,
      overPiastres: pace.overPiastres,
      projectedPiastres: pace.projectedPiastres,
      remainingPiastres: pace.remainingPiastres,
      savingPiastres: pace.savingPiastres,
      spentPiastres,
      state: pace.state,
      topCategory
    }
  }
}

export function insights(
  state: DemoState,
  range: InsightsRange,
  now = new Date()
): Insights {
  const offset = range === 'last' ? -1 : 0
  const from = startOfCairoMonth(now, offset)
  const to = startOfCairoMonth(now, offset + 1)
  const rows = debitsBetween(state.transactions, from, to)
  const previous = debitsBetween(
    state.transactions,
    startOfCairoMonth(now, offset - 1),
    from
  )
  const p = cairoParts(from)
  const days =
    range === 'this' ? cairoParts(now).day : daysInMonth(p.year, p.month)
  const strip = ({
    key,
    totalPiastres
  }: {
    key: string
    totalPiastres: number
  }) => ({
    key,
    totalPiastres
  })

  return {
    byBucket: totalsBy(rows, 'bucket').map(strip),
    byCategory: totalsBy(rows, 'category').map(strip),
    compare: { lastPiastres: sum(previous), thisPiastres: sum(rows) },
    daily: dailyTotals(rows, from, days),
    monthStart: from.toISOString(),
    topMerchants: totalsBy(rows, 'merchant')
      .slice(0, 5)
      .map(({ count, key, totalPiastres }) => ({
        count,
        merchant: key,
        totalPiastres
      })),
    totalPiastres: sum(rows)
  }
}
