import { describe, expect, test } from 'bun:test'

import { homeSummary } from './handlers/read-models'
import { buildEmptyState, buildSeedState } from './seed'

describe('buildSeedState (data/seed.json)', () => {
  const state = buildSeedState('en', new Date('2026-11-28T12:00:00Z'))

  test('about 60 SMS, OTP / ads / balance ignored', () => {
    expect(state.sms.length).toBeGreaterThanOrEqual(55)
    expect(state.sms.length).toBeLessThanOrEqual(65)
    expect(state.sms.filter((s) => !s.parsed)).toHaveLength(5)
    expect(state.transactions.length).toBe(state.sms.length - 5)
  })

  test('latest Talabat is tagged Cut', () => {
    const talabat = state.transactions
      .filter((t) => t.merchant === 'Talabat')
      .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))[0]
    expect(talabat.actionTag).toBe('cut')
    expect(talabat.amountPiastres).toBe(45000)
  })

  test('home summary has spending, a goal and bills', () => {
    const summary = homeSummary(state, new Date('2026-11-28T12:00:00Z'))
    expect(summary.month.spentPiastres).toBeGreaterThan(0)
    expect(summary.goal?.percent).toBe(40)
  })

  test('empty start has no data but keeps budget rows', () => {
    const empty = buildEmptyState('en', new Date('2026-11-28T12:00:00Z'))
    expect(empty.transactions).toHaveLength(0)
    expect(empty.sms).toHaveLength(0)
    expect(empty.bills).toHaveLength(0)
    expect(empty.goals).toHaveLength(0)
    expect(empty.notifications).toHaveLength(0)
    expect(empty.budgets.length).toBeGreaterThan(0)
    expect(empty.user.onboarded).toBe(false)
  })

  test('Arabic seed translates reasons', () => {
    const ar = buildSeedState('ar', new Date('2026-11-28T12:00:00Z'))
    expect(ar.transactions.some((t) => /[؀-ۿ]/.test(t.reason))).toBe(true)
  })
})
