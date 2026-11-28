import { describe, expect, test } from 'bun:test'

import { cairoToUtc } from '@/utils/dates'

import {
  type AdviceFacts,
  answerQuestion,
  applicableTips,
  detectIntent,
  monthSummary,
  pickTip
} from './advice'
import { billMissed, billReminder, lastDueDate } from './bills'
import { crossedMilestone, goalBehind, goalMilestone } from './goals'
import { calculatePace } from './pace'
import { detectRecurringBills } from './recurring'
import {
  bigPaymentRatio,
  crossedMonthlyBudget,
  crossedThreshold,
  percentUsed
} from './thresholds'
import { aiUsage, crossedCapWarning, usageMonthKey } from './usage'

describe('projection', () => {
  test('projects month-end spending from the daily rate', () => {
    const p = calculatePace({
      budgetPiastres: 1_000_000,
      dayOfMonth: 10,
      daysInMonth: 30,
      spentPiastres: 400_000
    })
    expect(p.projectedPiastres).toBe(1_200_000)
    expect(p.overPiastres).toBe(200_000)
    expect(p.state).toBe('over')
  })
})

describe('thresholds', () => {
  test('percentUsed floors', () => {
    expect(percentUsed(7_990, 10_000)).toBe(79)
    expect(percentUsed(1, 0)).toBe(0)
  })

  test('crossing 80% and 100%', () => {
    expect(crossedThreshold(7_000, 8_000, 10_000)).toBe(80)
    expect(crossedThreshold(8_500, 10_000, 10_000)).toBe(100)
    // jumping past both reports 100 only
    expect(crossedThreshold(1_000, 12_000, 10_000)).toBe(100)
  })

  test('no crossing', () => {
    expect(crossedThreshold(8_100, 9_000, 10_000)).toBeNull()
    expect(crossedThreshold(1_000, 2_000, 10_000)).toBeNull()
    expect(crossedThreshold(9_000, 8_000, 10_000)).toBeNull()
    expect(crossedThreshold(0, 9_000, 0)).toBeNull()
  })

  test('monthly budget crossing', () => {
    expect(crossedMonthlyBudget(9_000, 10_500, 10_000)).toBe(true)
    expect(crossedMonthlyBudget(10_100, 10_500, 10_000)).toBe(false)
    expect(crossedMonthlyBudget(9_000, 9_500, 10_000)).toBe(false)
  })

  test('big payment above 2× usual', () => {
    expect(bigPaymentRatio(210_000, 70_000)).toBe(3)
    expect(bigPaymentRatio(140_000, 70_000)).toBeNull()
    expect(bigPaymentRatio(500_000, undefined)).toBeNull()
  })
})

describe('recurring bills', () => {
  const tx = (
    merchant: string,
    month: number,
    day: number,
    egp: number,
    category = 'internet'
  ) => ({
    amountPiastres: egp * 100,
    category,
    direction: 'debit',
    merchant,
    occurredAt: cairoToUtc(2026, month, day, 18, 0)
  })

  test('same merchant, similar day and amount, 2+ months', () => {
    const bills = detectRecurringBills([
      tx('WE Internet', 9, 12, 550),
      tx('WE Internet', 10, 13, 560),
      tx('WE Internet', 11, 12, 545)
    ])
    expect(bills).toHaveLength(1)
    expect(bills[0]).toMatchObject({
      dayOfMonth: 12,
      merchant: 'WE Internet',
      usualAmountPiastres: 55_000
    })
  })

  test('ignores one-offs, wandering days, big amount swings, non-bills', () => {
    expect(detectRecurringBills([tx('WE', 11, 12, 550)])).toHaveLength(0)
    expect(
      detectRecurringBills([tx('WE', 10, 2, 550), tx('WE', 11, 20, 550)])
    ).toHaveLength(0)
    expect(
      detectRecurringBills([tx('WE', 10, 12, 200), tx('WE', 11, 12, 900)])
    ).toHaveLength(0)
    expect(
      detectRecurringBills([
        tx('Talabat', 10, 12, 300, 'food_delivery'),
        tx('Talabat', 11, 12, 300, 'food_delivery')
      ])
    ).toHaveLength(0)
  })
})

describe('bill reminders', () => {
  const now = new Date('2026-11-28T10:00:00Z')

  test('3 days and 1 day before, unpaid only', () => {
    expect(billReminder(3, false)).toBe('3d')
    expect(billReminder(1, false)).toBe('1d')
    expect(billReminder(2, false)).toBeNull()
    expect(billReminder(3, true)).toBeNull()
  })

  test('last due date', () => {
    expect(lastDueDate(25, now).toISOString()).toBe(
      cairoToUtc(2026, 11, 25, 10, 0).toISOString()
    )
    expect(lastDueDate(30, now).toISOString()).toBe(
      cairoToUtc(2026, 10, 30, 10, 0).toISOString()
    )
  })

  test('missed: 3+ days late without a payment', () => {
    expect(billMissed({ dayOfMonth: 25, lastPaidAt: null }, now)).toMatchObject(
      { daysLate: 3 }
    )
    expect(
      billMissed(
        { dayOfMonth: 25, lastPaidAt: new Date('2026-11-24T10:00:00Z') },
        now
      )
    ).toBeNull()
    expect(billMissed({ dayOfMonth: 26, lastPaidAt: null }, now)).toBeNull()
  })
})

describe('goals', () => {
  test('milestones', () => {
    expect(goalMilestone(24)).toBeNull()
    expect(goalMilestone(52)).toBe(50)
    expect(crossedMilestone(45, 55)).toBe(50)
    expect(crossedMilestone(51, 60)).toBeNull()
    expect(crossedMilestone(70, 100)).toBe(100)
  })

  test('behind from the 20th only', () => {
    const base = {
      projectedSavingPiastres: 100_000,
      reached: false,
      requiredMonthlyPiastres: 300_000
    }
    expect(goalBehind({ ...base, dayOfMonth: 19 })).toBeNull()
    expect(goalBehind({ ...base, dayOfMonth: 20 })).toEqual({
      gapPiastres: 200_000
    })
    expect(
      goalBehind({ ...base, dayOfMonth: 25, projectedSavingPiastres: 400_000 })
    ).toBeNull()
    expect(goalBehind({ ...base, dayOfMonth: 25, reached: true })).toBeNull()
  })
})

describe('AI usage', () => {
  test('meter and cap', () => {
    expect(aiUsage(40, 50)).toMatchObject({
      left: 10,
      nearCap: true,
      overCap: false,
      percent: 80
    })
    expect(aiUsage(50, 50).overCap).toBe(true)
    expect(aiUsage(3, 50).nearCap).toBe(false)
  })

  test('80% warning fires once', () => {
    expect(crossedCapWarning(39, 40, 50)).toBe(true)
    expect(crossedCapWarning(40, 41, 50)).toBe(false)
  })

  test('month key in Cairo time', () => {
    expect(usageMonthKey(new Date('2026-11-30T23:30:00Z'))).toBe('2026-12')
    expect(usageMonthKey(new Date('2026-11-15T10:00:00Z'))).toBe('2026-11')
  })
})

describe('advice', () => {
  const facts: AdviceFacts = {
    budgetsOver: [{ category: 'food_delivery', percent: 120 }],
    categories: [
      { count: 4, key: 'food_delivery', totalPiastres: 200_000 },
      { count: 2, key: 'groceries', totalPiastres: 100_000 }
    ],
    delivery: { avgPiastres: 45_000, countThisWeek: 4 },
    goal: {
      name: 'Car',
      percent: 40,
      reached: false,
      requiredMonthlyPiastres: 300_000
    },
    lastMonthPiastres: 250_000,
    month: {
      budgetPiastres: 1_000_000,
      dayOfMonth: 10,
      daysLeft: 21,
      overPiastres: 0,
      projectedPiastres: 900_000,
      remainingPiastres: 700_000,
      savingPiastres: 100_000,
      spentPiastres: 300_000,
      state: 'good',
      topCategory: 'food_delivery'
    },
    nextBill: { amountPiastres: 55_000, daysUntilDue: 2, merchant: 'WE' },
    subscriptions: [{ amountPiastres: 24_000, merchant: 'Netflix' }],
    topMerchant: { count: 4, merchant: 'Talabat' }
  }

  test('tips use real data, most useful first', () => {
    const tips = applicableTips(facts)
    expect(tips[0]).toEqual({
      key: 'deliveryWeek',
      params: { amount: 90_000, count: 4 }
    })
    expect(tips.map((t) => t.key)).toEqual([
      'deliveryWeek',
      'categoryOver',
      'subscription',
      'goalGap',
      'billSoon',
      'onPace'
    ])
  })

  test('tip rotates per day; generic when nothing applies', () => {
    expect(pickTip(facts, 1).key).toBe('categoryOver')
    const quiet: AdviceFacts = {
      ...facts,
      budgetsOver: [],
      delivery: { avgPiastres: 0, countThisWeek: 0 },
      goal: null,
      month: { ...facts.month, budgetPiastres: 0 },
      nextBill: null,
      subscriptions: []
    }
    expect(pickTip(quiet, 4).key).toBe('generic1')
  })

  test('month summary', () => {
    const s = monthSummary(facts)
    expect(s.headline).toEqual({
      key: 'under',
      params: { amount: 700_000, spent: 300_000 }
    })
    expect(s.points.map((p) => p.key)).toEqual([
      'topCategory',
      'moreThanLast',
      'topMerchant'
    ])
    expect(s.points[0].params.percent).toBe(67)
  })

  test('intents in English and Arabic', () => {
    expect(detectIntent('Where can I save this month?')).toBe('save')
    expect(detectIntent('ازاي اوفر فلوس؟')).toBe('save')
    expect(detectIntent('When is my internet bill due?')).toBe('bills')
    expect(detectIntent('هل انا ماشي كويس في الميزانية')).toBe('budget')
    expect(detectIntent('hello')).toBe('overview')
  })

  test('answers come from the numbers', () => {
    const lines = answerQuestion('where did I spend most?', facts)
    expect(lines[0].key).toBe('spendingIntro')
    expect(lines[1].params).toMatchObject({
      category: 'food_delivery',
      rank: 1
    })
    expect(answerQuestion('how is my goal', facts)[0].key).toBe('goal')
  })
})
