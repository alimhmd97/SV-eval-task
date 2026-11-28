import { describe, expect, test } from 'bun:test'

import { syncDetectedBills } from './handlers/bills'
import { listBills, listBillSuggestions } from './handlers/read-models'
import { buildSeedState } from './seed'

const NOW = new Date('2026-11-28T12:00:00Z')

describe('bills: user-owned + suggestions', () => {
  test('detected recurring payments are suggestions, not tracked bills', () => {
    const state = buildSeedState('en', NOW)
    const suggested = listBillSuggestions(state, NOW)
    const tracked = listBills(state, NOW)
    for (const s of suggested)
      expect(tracked.some((b) => b.id === s.id)).toBe(false)
    expect(tracked.every((b) => !b.detected)).toBe(true)
  })

  test('dismissed bills are never suggested again', () => {
    const state = buildSeedState('en', NOW)
    for (const b of state.bills)
      if (b.status === 'suggested') b.status = 'dismissed'
    expect(syncDetectedBills(state)).toHaveLength(0)
    expect(listBillSuggestions(state, NOW)).toHaveLength(0)
  })

  test('a manual bill picks up its latest payment', () => {
    const state = buildSeedState('en', NOW)
    const talabat = state.transactions
      .filter((r) => r.merchant === 'Talabat')
      .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))[0]
    state.bills.push({
      category: 'food_delivery',
      dayOfMonth: 1,
      detected: false,
      id: 'bill_manual',
      lastPaidAt: null,
      merchant: 'talabat',
      status: 'active',
      usualAmountPiastres: 10000
    })
    syncDetectedBills(state)
    expect(state.bills.find((b) => b.id === 'bill_manual')?.lastPaidAt).toBe(
      talabat.occurredAt
    )
  })
})
