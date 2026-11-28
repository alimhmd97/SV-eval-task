import {
  cairoDaysBetween,
  cairoParts,
  cairoToUtc,
  daysInMonth
} from '@/utils/dates'

/** Next due date (Cairo, 10:00) of a bill paid on `dayOfMonth`. */
export function nextDueDate(dayOfMonth: number, now: Date) {
  const p = cairoParts(now)
  const due = (year: number, month: number) =>
    cairoToUtc(
      year,
      month,
      Math.min(dayOfMonth, daysInMonth(year, month)),
      10,
      0
    )

  if (p.day <= Math.min(dayOfMonth, daysInMonth(p.year, p.month)))
    return due(p.year, p.month)
  const next = new Date(Date.UTC(p.year, p.month, 1))
  return due(next.getUTCFullYear(), next.getUTCMonth() + 1)
}

export type BillStatus = {
  daysUntilDue: number
  nextDueAt: Date
  paidThisCycle: boolean
}

/** Due date, days left, and whether it was already paid this month. */
export function billStatus(
  bill: { dayOfMonth: number; lastPaidAt: Date | null },
  now: Date
): BillStatus {
  const nextDueAt = nextDueDate(bill.dayOfMonth, now)
  const daysUntilDue = cairoDaysBetween(now, nextDueAt)
  // Paid early (in the 5 days before the due date) counts for this cycle
  const paidThisCycle =
    !!bill.lastPaidAt && cairoDaysBetween(bill.lastPaidAt, nextDueAt) <= 5
  return { daysUntilDue, nextDueAt, paidThisCycle }
}

/** The due date of the cycle that started on or before `now`. */
export function lastDueDate(dayOfMonth: number, now: Date) {
  const p = cairoParts(now)
  const due = (year: number, month: number) =>
    cairoToUtc(
      year,
      month,
      Math.min(dayOfMonth, daysInMonth(year, month)),
      10,
      0
    )
  const thisMonth = due(p.year, p.month)
  if (thisMonth <= now) return thisMonth
  const prev = new Date(Date.UTC(p.year, p.month - 2, 1))
  return due(prev.getUTCFullYear(), prev.getUTCMonth() + 1)
}

/** Which reminder the real app would send today (3 days / 1 day before). */
export function billReminder(daysUntilDue: number, paidThisCycle: boolean) {
  if (paidThisCycle) return null
  if (daysUntilDue === 3) return '3d' as const
  if (daysUntilDue === 1) return '1d' as const
  return null
}

export const BILL_MISSED_AFTER_DAYS = 3

/**
 * "Did you pay it?": 3+ days after the usual date with no payment seen
 * since 5 days before that date.
 */
export function billMissed(
  bill: { dayOfMonth: number; lastPaidAt: Date | null },
  now: Date
) {
  const due = lastDueDate(bill.dayOfMonth, now)
  const late = cairoDaysBetween(due, now)
  if (late < BILL_MISSED_AFTER_DAYS) return null
  const paid =
    !!bill.lastPaidAt && cairoDaysBetween(bill.lastPaidAt, due) <= 5
  return paid ? null : { daysLate: late, dueAt: due }
}
