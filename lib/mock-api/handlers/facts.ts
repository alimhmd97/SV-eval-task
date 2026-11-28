import {
  type AdviceFacts,
  type AdviceLine,
  MONEY_PARAMS
} from '@/lib/finance/advice'
import { calculatePace } from '@/lib/finance/pace'
import { percentUsed } from '@/lib/finance/thresholds'

import type { Locale } from '@/types/enums'

import { cairoParts, daysInMonth, formatEGP, startOfCairoMonth } from '@/utils'

import { debitsBetween, sum, totalsBy } from './aggregates'
import { listBills, toGoal } from './read-models'

import type { Translator } from '../translator'
import type { DemoState } from '../types'

const DAY = 86_400_000

/**
 * The user's numbers as advice facts, for this month (`offset` 0) or a past
 * month (-1). Shared by the rule-based advice and the AI context.
 */
export function adviceFacts(
  state: DemoState,
  now = new Date(),
  offset = 0
): AdviceFacts {
  const from = startOfCairoMonth(now, offset)
  const to = startOfCairoMonth(now, offset + 1)
  const rows = debitsBetween(state.transactions, from, to)
  const p = cairoParts(from)
  const total = daysInMonth(p.year, p.month)
  const day = offset === 0 ? cairoParts(now).day : total
  const budget = state.user.monthlyBudgetPiastres
  const spent = sum(rows)
  const pace = calculatePace({
    budgetPiastres: budget,
    dayOfMonth: day,
    daysInMonth: total,
    spentPiastres: spent
  })
  const categories = totalsBy(rows, 'category').map(
    ({ count, key, totalPiastres }) => ({ count, key, totalPiastres })
  )
  const spentBy = new Map(categories.map((c) => [c.key, c.totalPiastres]))

  const weekAgo = now.getTime() - 7 * DAY
  const delivery = state.transactions.filter(
    (r) =>
      r.direction === 'debit' &&
      r.category === 'food_delivery' &&
      Date.parse(r.occurredAt) >= weekAgo
  )
  const subs = state.transactions
    .filter((r) => r.category === 'subscriptions' && r.direction === 'debit')
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
  const merchants = totalsBy(rows, 'merchant').sort((a, b) => b.count - a.count)
  const goals = [...state.goals].sort((a, b) =>
    a.targetDate.localeCompare(b.targetDate)
  )
  const goal = goals[0] ? toGoal(goals[0], now) : null
  const bill = listBills(state, now).find((b) => !b.paidThisCycle)

  return {
    budgetsOver: state.budgets
      .map((b) => ({
        category: b.category,
        limitPiastres: b.monthlyLimitPiastres,
        percent: percentUsed(
          spentBy.get(b.category) ?? 0,
          b.monthlyLimitPiastres
        ),
        spentPiastres: spentBy.get(b.category) ?? 0
      }))
      .filter((b) => b.percent >= 90)
      .sort((a, b) => b.percent - a.percent),
    categories,
    delivery: {
      avgPiastres: delivery.length
        ? Math.round(sum(delivery) / delivery.length)
        : 0,
      countThisWeek: delivery.length
    },
    goal: goal && {
      name: goal.name,
      percent: goal.percent,
      reached: goal.reached,
      requiredMonthlyPiastres: goal.requiredMonthlyPiastres
    },
    lastMonthPiastres: sum(
      debitsBetween(
        state.transactions,
        startOfCairoMonth(now, offset - 1),
        from
      )
    ),
    month: {
      budgetPiastres: budget,
      dayOfMonth: day,
      daysLeft: total - day + 1,
      overPiastres: pace.overPiastres,
      projectedPiastres: pace.projectedPiastres,
      remainingPiastres: pace.remainingPiastres,
      savingPiastres: pace.savingPiastres,
      spentPiastres: spent,
      state: pace.state,
      topCategory: categories.find((c) => c.key !== 'rent')?.key ?? null
    },
    nextBill: bill
      ? {
          amountPiastres: bill.usualAmountPiastres,
          daysUntilDue: bill.daysUntilDue,
          merchant: bill.merchant
        }
      : null,
    subscriptions: subs[0]
      ? [{ amountPiastres: subs[0].amountPiastres, merchant: subs[0].merchant }]
      : [],
    topMerchant: merchants[0]
      ? { count: merchants[0].count, merchant: merchants[0].key }
      : null
  }
}

/** Facts as plain EGP numbers + labels for the AI (no SMS text, no names). */
export function aiContext(facts: AdviceFacts, t: Translator) {
  const egp = (p: number) => Math.round(p / 100)
  const label = (c: string) => t(`categories.${c}` as never)
  return {
    budgetEgp: egp(facts.month.budgetPiastres),
    // Explicit fields: "percentOfLimit: 422" was read by the model as "422% over"
    categoriesOverBudget: facts.budgetsOver.map((b) => ({
      category: label(b.category),
      limitEgp: egp(b.limitPiastres ?? 0),
      overLimitByPercent: Math.max(0, b.percent - 100),
      percentOfLimitUsed: b.percent,
      spentEgp: egp(b.spentPiastres ?? 0)
    })),
    categoriesThisMonth: facts.categories
      .slice(0, 6)
      .map((c) => ({
        category: label(c.key),
        count: c.count,
        egp: egp(c.totalPiastres)
      })),
    dayOfMonth: facts.month.dayOfMonth,
    daysLeft: facts.month.daysLeft,
    deliveryOrdersLast7Days: facts.delivery.countThisWeek,
    goal: facts.goal && {
      percent: facts.goal.percent,
      requiredMonthlyEgp: egp(facts.goal.requiredMonthlyPiastres)
    },
    lastMonthSpentEgp: egp(facts.lastMonthPiastres),
    nextBill: facts.nextBill && {
      dueInDays: facts.nextBill.daysUntilDue,
      egp: egp(facts.nextBill.amountPiastres),
      merchant: facts.nextBill.merchant
    },
    paceState: facts.month.state,
    projectedMonthEndEgp: egp(facts.month.projectedPiastres),
    spentEgp: egp(facts.month.spentPiastres),
    subscriptions: facts.subscriptions.map((s) => ({
      egp: egp(s.amountPiastres),
      merchant: s.merchant
    }))
  }
}

/** A rule-based advice line → text in the user's language. */
export function renderLine(t: Translator, locale: Locale, line: AdviceLine) {
  const values: Record<string, number | string> = {}
  for (const [k, v] of Object.entries(line.params)) {
    if (MONEY_PARAMS.has(k) && typeof v === 'number')
      values[k] = formatEGP(v, locale, { whole: true })
    else if (k === 'category') values[k] = t(`categories.${v}` as never)
    else values[k] = v
  }
  return t(`advice.lines.${line.key}` as never, values as never)
}
