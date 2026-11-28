import { pickTip } from '@/lib/finance/advice'
import { billMissed } from '@/lib/finance/bills'
import { calculatePace } from '@/lib/finance/pace'
import {
  bigPaymentRatio,
  crossedMonthlyBudget,
  crossedThreshold
} from '@/lib/finance/thresholds'
import { usageMonthKey } from '@/lib/finance/usage'
import {
  buildNotification,
  type NotificationContext
} from '@/lib/notifications/build'
import {
  NOTIFICATION_MONEY_PARAMS,
  type NotificationParams,
  type NotificationType,
  visibleInMode
} from '@/lib/notifications/catalog'

import type { NotificationItem } from '@/query/notifications'

import type { Locale } from '@/types/enums'

import {
  cairoParts,
  daysInMonth,
  formatDate,
  formatEGP,
  formatMonth,
  startOfCairoMonth
} from '@/utils'

import { newId } from '../ids'
import { debitsBetween, sum, totalsBy } from './aggregates'
import { isActiveBill } from './bills'
import { adviceFacts, renderLine } from './facts'
import { AI_CAP, listBills, listBudgets, toGoal } from './read-models'

import type { Translator } from '../translator'
import type { DemoState, NotificationRecord, TransactionRecord } from '../types'

const DAY = 86_400_000

/** Usual (average) debit per category over the 30 days before `at`. */
export function categoryAverages(rows: TransactionRecord[], at: number) {
  const recent = rows.filter((r) => {
    const time = Date.parse(r.occurredAt)
    return r.direction === 'debit' && time < at && time >= at - 30 * DAY
  })
  return new Map(
    totalsBy(recent, 'category').map((c) => [
      c.key,
      Math.round(c.totalPiastres / c.count)
    ])
  )
}

/** Current data → the facts every notification builder reads. */
export function notificationContext(
  state: DemoState,
  t: Translator,
  locale: Locale,
  now = new Date()
): NotificationContext {
  const monthStart = startOfCairoMonth(now)
  const monthRows = debitsBetween(state.transactions, monthStart)
  const p = cairoParts(now)
  const pace = calculatePace({
    budgetPiastres: state.user.monthlyBudgetPiastres,
    dayOfMonth: p.day,
    daysInMonth: daysInMonth(p.year, p.month),
    spentPiastres: sum(monthRows)
  })
  const debits = state.transactions
    .filter((r) => r.direction === 'debit')
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))

  let bigPayment: NotificationContext['bigPayment'] = null
  for (const row of monthRows) {
    const at = Date.parse(row.occurredAt)
    const times = bigPaymentRatio(
      row.amountPiastres,
      categoryAverages(state.transactions, at).get(row.category)
    )
    if (times && (!bigPayment || times > bigPayment.times))
      bigPayment = {
        amountPiastres: row.amountPiastres,
        merchant: row.merchant,
        times
      }
  }

  const bills = listBills(state, now)
  const nextBill = bills.find((b) => !b.paidThisCycle)
  const missed = state.bills.find(
    (b) =>
      isActiveBill(b) &&
      billMissed(
        {
          dayOfMonth: b.dayOfMonth,
          lastPaidAt: b.lastPaidAt ? new Date(b.lastPaidAt) : null
        },
        now
      )
  )
  const sub = debits.find((r) => r.category === 'subscriptions')
  const goals = [...state.goals].sort((a, b) =>
    a.targetDate.localeCompare(b.targetDate)
  )
  const goal = goals[0] ? toGoal(goals[0], now) : null
  const lastMonthSpent = sum(
    debitsBetween(state.transactions, startOfCairoMonth(now, -1), monthStart)
  )
  const facts = adviceFacts(state, now)

  return {
    ai: {
      cap: AI_CAP,
      resetAt: startOfCairoMonth(now, 1).toISOString(),
      used: state.user.aiCallsThisMonth
    },
    bigPayment,
    budgets: listBudgets(state, now).map((b) => ({
      category: b.category,
      limitPiastres: b.monthlyLimitPiastres,
      percent: b.percent,
      spentPiastres: b.spentPiastres
    })),
    goal: goal && {
      percent: goal.percent,
      requiredMonthlyPiastres: goal.requiredMonthlyPiastres,
      savedPiastres: goal.savedPiastres,
      targetPiastres: goal.targetPiastres
    },
    lastDebit: debits[0]
      ? {
          actionTag: debits[0].actionTag,
          amountPiastres: debits[0].amountPiastres,
          merchant: debits[0].merchant
        }
      : null,
    lastMonth: {
      monthStart: startOfCairoMonth(now, -1).toISOString(),
      savedPiastres: Math.max(
        0,
        state.user.monthlyBudgetPiastres - lastMonthSpent
      ),
      spentPiastres: lastMonthSpent
    },
    missedBill: missed ? { merchant: missed.merchant } : null,
    month: {
      budgetPiastres: state.user.monthlyBudgetPiastres,
      daysLeft: daysInMonth(p.year, p.month) - p.day + 1,
      overPiastres: pace.overPiastres,
      projectedPiastres: pace.projectedPiastres,
      spentPiastres: sum(monthRows),
      topCategory: facts.month.topCategory
    },
    nextBill: nextBill
      ? {
          amountPiastres: nextBill.usualAmountPiastres,
          merchant: nextBill.merchant
        }
      : null,
    reviewSubscription: sub
      ? { amountPiastres: sub.amountPiastres, merchant: sub.merchant }
      : null,
    tip:
      state.advisor.tip?.value ??
      renderLine(t, locale, pickTip(facts, Math.floor(now.getTime() / DAY)))
  }
}

/** Stored params → display values (money, category, tag, dates). */
export function notificationValues(
  params: NotificationParams,
  t: Translator,
  locale: Locale
) {
  const values: Record<string, number | string> = {}
  for (const [k, v] of Object.entries(params)) {
    if (NOTIFICATION_MONEY_PARAMS.has(k) && typeof v === 'number')
      values[k] = formatEGP(v, locale, { whole: true })
    else if (k === 'category') values[k] = t(`categories.${v}` as never)
    else if (k === 'tag') values[k] = t(`tags.action.${v}` as never)
    else if (k === 'date' && typeof v === 'string' && v)
      values[k] = formatDate(v, locale)
    else if (k === 'month' && typeof v === 'string' && v)
      values[k] = formatMonth(v, locale)
    else values[k] = v
  }
  return values
}

/** Saves a notification (key + params; title/body kept as a text fallback). */
export function createNotification(
  state: DemoState,
  type: NotificationType,
  params: NotificationParams,
  t: Translator,
  locale: Locale,
  now = new Date()
): NotificationRecord {
  const values = notificationValues(params, t, locale) as never
  const record: NotificationRecord = {
    body: t(`notifications.catalog.${type}.body` as never, values),
    createdAt: now.toISOString(),
    id: newId('ntf'),
    params,
    readAt: null,
    title: t(`notifications.catalog.${type}.title` as never, values),
    type
  }
  state.notifications.push(record)
  return record
}

/** Builds from current data (simulator + real triggers share this). */
export function sendNotification(
  state: DemoState,
  type: NotificationType,
  t: Translator,
  locale: Locale,
  now = new Date()
) {
  const { params } = buildNotification(
    type,
    notificationContext(state, t, locale, now)
  )
  return createNotification(state, type, params, t, locale, now)
}

const once = (state: DemoState, key: string) => {
  if (state.sentKeys.includes(key)) return false
  state.sentKeys.push(key)
  return true
}

/** ISO week-ish key: pace warnings go out at most once a week. */
const weekKey = (now: Date) =>
  `${now.getUTCFullYear()}-w${Math.floor(now.getTime() / (7 * DAY))}`

/**
 * Real triggers after new SMS are saved (what the real app would push):
 * payment recorded, unusual payment, category 80% / 100%, monthly budget
 * passed, pace warning. "Once per month" alerts are deduped in `sentKeys`.
 */
export function triggerAfterIngest(
  state: DemoState,
  before: TransactionRecord[],
  added: TransactionRecord[],
  t: Translator,
  locale: Locale,
  now = new Date()
): NotificationRecord[] {
  const out: NotificationRecord[] = []
  const monthStart = startOfCairoMonth(now)
  const month = usageMonthKey(now)
  const fresh = added.filter(
    (r) =>
      r.direction === 'debit' &&
      Date.parse(r.occurredAt) >= monthStart.getTime()
  )
  if (!fresh.length) return out

  // Payment recorded: only for a live SMS, not a bulk import
  const last = [...fresh]
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
    .at(-1)!
  if (added.length <= 3)
    out.push(
      createNotification(
        state,
        'sms_captured',
        {
          amount: last.amountPiastres,
          merchant: last.merchant,
          tag: last.actionTag
        },
        t,
        locale,
        now
      )
    )

  for (const row of fresh) {
    const times = bigPaymentRatio(
      row.amountPiastres,
      categoryAverages(before, Date.parse(row.occurredAt)).get(row.category)
    )
    if (times)
      out.push(
        createNotification(
          state,
          'big_payment',
          { amount: row.amountPiastres, merchant: row.merchant, times },
          t,
          locale,
          now
        )
      )
  }

  const p = cairoParts(now)
  const daysLeft = daysInMonth(p.year, p.month) - p.day + 1
  const spentBefore = new Map(
    totalsBy(debitsBetween(before, monthStart), 'category').map((c) => [
      c.key,
      c.totalPiastres
    ])
  )
  const spentAfter = new Map(
    totalsBy(debitsBetween(state.transactions, monthStart), 'category').map(
      (c) => [c.key, c.totalPiastres]
    )
  )
  for (const budget of state.budgets) {
    const b = spentBefore.get(budget.category) ?? 0
    const a = spentAfter.get(budget.category) ?? 0
    const level = crossedThreshold(b, a, budget.monthlyLimitPiastres)
    if (!level || !once(state, `budget_${level}:${budget.category}:${month}`))
      continue
    out.push(
      createNotification(
        state,
        level === 100 ? 'budget_100' : 'budget_80',
        {
          category: budget.category,
          days: daysLeft,
          limit: budget.monthlyLimitPiastres,
          spent: a
        },
        t,
        locale,
        now
      )
    )
  }

  const budget = state.user.monthlyBudgetPiastres
  const totalBefore = sum(debitsBetween(before, monthStart))
  const totalAfter = sum(debitsBetween(state.transactions, monthStart))
  if (
    crossedMonthlyBudget(totalBefore, totalAfter, budget) &&
    once(state, `monthly_over:${month}`)
  ) {
    const top = adviceFacts(state, now).month.topCategory ?? 'other'
    out.push(
      createNotification(
        state,
        'monthly_over',
        { amount: totalAfter - budget, category: top },
        t,
        locale,
        now
      )
    )
  }

  const paceOf = (spent: number) =>
    calculatePace({
      budgetPiastres: budget,
      dayOfMonth: p.day,
      daysInMonth: daysInMonth(p.year, p.month),
      spentPiastres: spent
    })
  const paceAfter = paceOf(totalAfter)
  if (
    budget > 0 &&
    paceOf(totalBefore).state === 'good' &&
    paceAfter.state !== 'good' &&
    once(state, `pace:${weekKey(now)}`)
  )
    out.push(
      createNotification(
        state,
        'pace_warning',
        { budget, projected: paceAfter.projectedPiastres },
        t,
        locale,
        now
      )
    )

  return out
}

export const toNotificationItem = (
  row: NotificationRecord
): NotificationItem => ({
  ...row
})

/** Inbox: newest first, Simple mode hides detailed-only types. */
export function visibleNotifications(state: DemoState) {
  return [...state.notifications]
    .filter((n) => visibleInMode(n.type, state.user.mode))
    .sort(
      (a, b) =>
        b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)
    )
}

export const unreadCount = (state: DemoState) =>
  visibleNotifications(state).filter((n) => !n.readAt).length
