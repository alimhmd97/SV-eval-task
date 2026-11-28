import { detectRecurringBills } from '@/lib/finance/recurring'

import { newId } from '../ids'

import type { BillRecord, DemoState } from '../types'

export const billStatusOf = (b: BillRecord) => b.status ?? 'active'
export const isActiveBill = (b: BillRecord) => billStatusOf(b) === 'active'

const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase()

/**
 * Keeps bills in sync with the transactions:
 * - every known bill (active or suggested) gets its latest payment as `lastPaidAt`
 *   (matched by merchant), so manual bills are marked paid too;
 * - recurring payments that aren't known yet become **suggestions** — the user
 *   decides with "Add as bill" / "Not a bill". Dismissed merchants never come back.
 * Returns the suggestions created by this run.
 */
export function syncDetectedBills(state: DemoState): BillRecord[] {
  for (const bill of state.bills) {
    if (billStatusOf(bill) === 'dismissed') continue
    const last = state.transactions
      .filter((r) => r.direction === 'debit' && same(r.merchant, bill.merchant))
      .reduce<null | string>(
        (max, r) => (!max || r.occurredAt > max ? r.occurredAt : max),
        null
      )
    if (last && (!bill.lastPaidAt || last > bill.lastPaidAt))
      bill.lastPaidAt = last
  }

  const found = detectRecurringBills(
    state.transactions.map((r) => ({
      ...r,
      occurredAt: new Date(r.occurredAt)
    }))
  )
  const added: BillRecord[] = []
  for (const bill of found) {
    if (state.bills.some((b) => same(b.merchant, bill.merchant))) continue
    const row: BillRecord = {
      category: bill.category,
      dayOfMonth: bill.dayOfMonth,
      detected: true,
      id: newId('bill'),
      lastPaidAt: bill.lastPaidAt.toISOString(),
      merchant: bill.merchant,
      status: 'suggested',
      usualAmountPiastres: bill.usualAmountPiastres
    }
    state.bills.push(row)
    added.push(row)
  }
  return added
}
