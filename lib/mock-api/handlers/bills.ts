import { detectRecurringBills } from '@/lib/finance/recurring'

import { newId } from '../ids'

import type { DemoState } from '../types'

/**
 * Recurring-bill detection over the stored transactions: adds bills that
 * aren't known yet and moves `lastPaidAt` forward for known ones.
 */
export function syncDetectedBills(state: DemoState) {
  const found = detectRecurringBills(
    state.transactions.map((r) => ({
      ...r,
      occurredAt: new Date(r.occurredAt)
    }))
  )
  const added: string[] = []
  for (const bill of found) {
    const known = state.bills.find(
      (b) => b.merchant.toLowerCase() === bill.merchant.toLowerCase()
    )
    const paidAt = bill.lastPaidAt.toISOString()
    if (known) {
      if (!known.lastPaidAt || paidAt > known.lastPaidAt)
        known.lastPaidAt = paidAt
      continue
    }
    state.bills.push({
      category: bill.category,
      dayOfMonth: bill.dayOfMonth,
      detected: true,
      id: newId('bill'),
      lastPaidAt: paidAt,
      merchant: bill.merchant,
      usualAmountPiastres: bill.usualAmountPiastres
    })
    added.push(bill.merchant)
  }
  return added
}
