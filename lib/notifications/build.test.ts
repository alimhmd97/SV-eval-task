import { describe, expect, test } from 'bun:test'

import { buildNotification, type NotificationContext } from './build'
import {
  NOTIFICATION_CATALOG,
  NOTIFICATION_TYPES,
  visibleInMode
} from './catalog'

const empty: NotificationContext = {
  ai: { cap: 50, resetAt: '2026-12-01T00:00:00.000Z', used: 0 },
  bigPayment: null,
  budgets: [],
  goal: null,
  lastDebit: null,
  lastMonth: { monthStart: '', savedPiastres: 0, spentPiastres: 0 },
  missedBill: null,
  month: {
    budgetPiastres: 0,
    daysLeft: 3,
    overPiastres: 0,
    projectedPiastres: 0,
    spentPiastres: 0,
    topCategory: null
  },
  nextBill: null,
  reviewSubscription: null,
  tip: null
}

describe('notification builder', () => {
  test('every catalog type builds (example fallback without data)', () => {
    for (const type of NOTIFICATION_TYPES) {
      const n = buildNotification(type, empty)
      expect(n.params).toBeDefined()
      expect(NOTIFICATION_CATALOG[type].type).toBe(type)
    }
  })

  test('uses real data when present', () => {
    const n = buildNotification('sms_captured', {
      ...empty,
      lastDebit: {
        actionTag: 'cut',
        amountPiastres: 45_000,
        merchant: 'Talabat'
      }
    })
    expect(n).toEqual({
      params: { amount: 45_000, merchant: 'Talabat', tag: 'cut' },
      real: true
    })
  })

  test('budget_80 picks a category between 80% and 100%', () => {
    const n = buildNotification('budget_80', {
      ...empty,
      budgets: [
        {
          category: 'dining',
          limitPiastres: 1000,
          percent: 130,
          spentPiastres: 1300
        },
        {
          category: 'groceries',
          limitPiastres: 1000,
          percent: 85,
          spentPiastres: 850
        }
      ]
    })
    expect(n.params.category).toBe('groceries')
  })

  test('goal progress rounds down to a milestone', () => {
    const n = buildNotification('goal_progress', {
      ...empty,
      goal: {
        percent: 62,
        requiredMonthlyPiastres: 1,
        savedPiastres: 620,
        targetPiastres: 1000
      }
    })
    expect(n.params.percent).toBe(50)
  })

  test('simple mode hides detailed-only types', () => {
    expect(visibleInMode('budget_80', 'simple')).toBe(false)
    expect(visibleInMode('budget_100', 'simple')).toBe(true)
    expect(visibleInMode('budget_80', 'detailed')).toBe(true)
  })
})
