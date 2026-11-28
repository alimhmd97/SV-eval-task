import { cairoParts } from '@/utils/dates'

export type RecurringInput = {
  amountPiastres: number
  category: string
  direction: string
  merchant: string
  occurredAt: Date
}

export type RecurringBill = {
  category: string
  dayOfMonth: number
  lastPaidAt: Date
  merchant: string
  usualAmountPiastres: number
}

/** Categories that can be a recurring bill (rent, utilities, phone…). */
export const RECURRING_CATEGORIES = new Set([
  'internet',
  'phone',
  'rent',
  'subscriptions',
  'utilities'
])

const MAX_DAY_SPREAD = 4
const MAX_AMOUNT_DRIFT = 0.25

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2)
}

/**
 * Recurring-bill detection: a merchant in a bill-like category paid in at
 * least 2 different months, on roughly the same day (± 4 days) and for a
 * similar amount (± 25% of the median).
 */
export function detectRecurringBills(
  rows: RecurringInput[]
): RecurringBill[] {
  const byMerchant = new Map<string, RecurringInput[]>()
  for (const row of rows) {
    if (row.direction !== 'debit' || !RECURRING_CATEGORIES.has(row.category))
      continue
    const list = byMerchant.get(row.merchant) ?? []
    list.push(row)
    byMerchant.set(row.merchant, list)
  }

  const bills: RecurringBill[] = []
  for (const [merchant, list] of byMerchant) {
    const parts = list.map((r) => ({ ...cairoParts(r.occurredAt), row: r }))
    const months = new Set(parts.map((p) => `${p.year}-${p.month}`))
    if (months.size < 2) continue

    const days = parts.map((p) => p.day)
    if (Math.max(...days) - Math.min(...days) > MAX_DAY_SPREAD) continue

    const usual = median(list.map((r) => r.amountPiastres))
    const drift = list.every(
      (r) => Math.abs(r.amountPiastres - usual) <= usual * MAX_AMOUNT_DRIFT
    )
    if (!drift) continue

    const latest = list.reduce((a, b) => (a.occurredAt > b.occurredAt ? a : b))
    bills.push({
      category: latest.category,
      dayOfMonth: median(days),
      lastPaidAt: latest.occurredAt,
      merchant,
      usualAmountPiastres: Math.round(usual / 100) * 100
    })
  }
  return bills.sort((a, b) => a.dayOfMonth - b.dayOfMonth)
}
