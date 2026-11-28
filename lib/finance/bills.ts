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
