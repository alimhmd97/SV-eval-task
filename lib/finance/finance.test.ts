import { describe, expect, test } from 'bun:test'

import { cairoParts } from '@/utils/dates'

import { billStatus, nextDueDate } from './bills'
import { calculatePace } from './pace'
import { monthsUntil, savingsProgress } from './savings'

describe('calculatePace', () => {
  const base = { budgetPiastres: 1_000_000, daysInMonth: 30 }

  test('good when well under pace', () => {
    const p = calculatePace({ ...base, dayOfMonth: 15, spentPiastres: 300_000 })
    expect(p.state).toBe('good')
    expect(p.projectedPiastres).toBe(600_000)
    expect(p.savingPiastres).toBe(400_000)
  })

  test('careful between 0.9 and 1.1', () => {
    const p = calculatePace({ ...base, dayOfMonth: 15, spentPiastres: 500_000 })
    expect(p.state).toBe('careful')
  })

  test('careful when under 10% of budget is left', () => {
    const p = calculatePace({ ...base, dayOfMonth: 29, spentPiastres: 920_000 })
    expect(p.state).toBe('careful')
  })

  test('over when pace > 1.1 or spent > budget', () => {
    expect(
      calculatePace({ ...base, dayOfMonth: 10, spentPiastres: 500_000 }).state
    ).toBe('over')
    const p = calculatePace({
      ...base,
      dayOfMonth: 30,
      spentPiastres: 1_080_000
    })
    expect(p.state).toBe('over')
    expect(p.overPiastres).toBe(80_000)
  })

  test('no budget → good, nothing over', () => {
    const p = calculatePace({
      ...base,
      budgetPiastres: 0,
      dayOfMonth: 5,
      spentPiastres: 1000
    })
    expect(p.state).toBe('good')
  })
})

describe('savings', () => {
  const now = new Date('2026-11-28T10:00:00Z')

  test('monthsUntil is at least 1', () => {
    expect(monthsUntil(new Date('2026-12-01T00:00:00Z'), now)).toBe(1)
    expect(monthsUntil(new Date('2027-05-28T00:00:00Z'), now)).toBe(6)
  })

  test('required monthly saving', () => {
    const s = savingsProgress(
      {
        savedPiastres: 1_200_000,
        targetDate: new Date('2027-05-28T00:00:00Z'),
        targetPiastres: 3_000_000
      },
      now
    )
    expect(s.percent).toBe(40)
    expect(s.requiredMonthlyPiastres).toBe(300_000)
    expect(s.reached).toBe(false)
  })

  test('reached goal needs nothing more', () => {
    const s = savingsProgress(
      {
        savedPiastres: 500,
        targetDate: new Date('2027-01-01T00:00:00Z'),
        targetPiastres: 500
      },
      now
    )
    expect(s).toMatchObject({
      percent: 100,
      reached: true,
      requiredMonthlyPiastres: 0
    })
  })
})

describe('bills', () => {
  const now = new Date('2026-11-28T10:00:00Z')

  test('due day later this month', () => {
    const due = nextDueDate(30, now)
    expect(cairoParts(due)).toMatchObject({ day: 30, month: 11 })
  })

  test('due day passed → next month', () => {
    expect(cairoParts(nextDueDate(5, now))).toMatchObject({ day: 5, month: 12 })
  })

  test('day 31 clamps to short months', () => {
    expect(
      cairoParts(nextDueDate(31, new Date('2027-02-10T10:00:00Z')))
    ).toMatchObject({ day: 28, month: 2 })
  })

  test('status: days until due and early payment', () => {
    const unpaid = billStatus(
      { dayOfMonth: 1, lastPaidAt: new Date('2026-11-01T09:00:00Z') },
      now
    )
    expect(unpaid).toMatchObject({ daysUntilDue: 3, paidThisCycle: false })
    const early = billStatus(
      { dayOfMonth: 1, lastPaidAt: new Date('2026-11-27T09:00:00Z') },
      now
    )
    expect(early.paidThisCycle).toBe(true)
  })
})
