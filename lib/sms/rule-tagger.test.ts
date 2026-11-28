import { describe, expect, test } from 'bun:test'

import {
  buildTaggerContext,
  type HistoryItem,
  tagTransaction
} from './rule-tagger'

const NOW = new Date('2026-11-28T18:00:00Z')
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000)

const talabat = (amountPiastres: number, days: number): HistoryItem => ({
  amountPiastres,
  category: 'food_delivery',
  direction: 'debit',
  merchant: 'Talabat',
  occurredAt: daysAgo(days)
})

describe('buildTaggerContext', () => {
  test('averages last 30 days and counts last 7 days', () => {
    const ctx = buildTaggerContext(
      [
        talabat(20000, 1),
        talabat(20000, 3),
        talabat(26000, 6),
        talabat(90000, 40)
      ],
      NOW
    )
    expect(ctx.categoryAvgPiastres.food_delivery).toBe(22000)
    expect(ctx.merchantCountThisWeek.Talabat).toBe(3)
  })

  test('ignores credits and future items', () => {
    const ctx = buildTaggerContext(
      [
        { ...talabat(50000, 1), direction: 'credit' },
        { ...talabat(50000, 0), occurredAt: new Date(NOW.getTime() + 1000) }
      ],
      NOW
    )
    expect(ctx.categoryAvgPiastres.food_delivery).toBeUndefined()
  })
})

describe('tagTransaction', () => {
  test('Talabat 450 EGP, 4th this week → expensive, optional, cut', () => {
    const ctx = buildTaggerContext(
      [talabat(20000, 1), talabat(22000, 2), talabat(21000, 4)],
      NOW
    )
    const tags = tagTransaction(
      {
        amountPiastres: 45000,
        category: 'food_delivery',
        direction: 'debit',
        merchant: 'Talabat'
      },
      ctx
    )
    expect(tags).toMatchObject({
      actionTag: 'cut',
      bucket: 'wants',
      costTag: 'expensive',
      needTag: 'optional',
      reasonKey: 'nthThisWeek',
      reasonParams: { count: 4 }
    })
  })

  test('Electricity → normal, urgent, keep', () => {
    const tags = tagTransaction(
      {
        amountPiastres: 60000,
        category: 'utilities',
        direction: 'debit',
        merchant: 'Electricity'
      },
      { categoryAvgPiastres: { utilities: 58000 }, merchantCountThisWeek: {} }
    )
    expect(tags).toMatchObject({
      actionTag: 'keep',
      bucket: 'bills',
      costTag: 'normal',
      needTag: 'urgent'
    })
  })

  test('Netflix → optional, review (subscription)', () => {
    const tags = tagTransaction(
      {
        amountPiastres: 24000,
        category: 'subscriptions',
        direction: 'debit',
        merchant: 'Netflix'
      },
      { categoryAvgPiastres: {}, merchantCountThisWeek: {} }
    )
    expect(tags).toMatchObject({
      actionTag: 'review',
      needTag: 'optional',
      reasonKey: 'subscription'
    })
  })

  test('salary credit → keep, savings bucket', () => {
    const tags = tagTransaction(
      {
        amountPiastres: 1800000,
        category: 'income',
        direction: 'credit',
        merchant: 'Salary'
      },
      { categoryAvgPiastres: {}, merchantCountThisWeek: {} }
    )
    expect(tags).toMatchObject({
      actionTag: 'keep',
      bucket: 'savings',
      reasonKey: 'income'
    })
  })

  test('expensive need → review, above usual', () => {
    const tags = tagTransaction(
      {
        amountPiastres: 210000,
        category: 'groceries',
        direction: 'debit',
        merchant: 'Carrefour'
      },
      { categoryAvgPiastres: { groceries: 70000 }, merchantCountThisWeek: {} }
    )
    expect(tags).toMatchObject({
      actionTag: 'review',
      costTag: 'expensive',
      reasonKey: 'aboveUsual',
      reasonParams: { times: 3 }
    })
  })

  test('normal want → keep, within usual', () => {
    const tags = tagTransaction(
      {
        amountPiastres: 15000,
        category: 'dining',
        direction: 'debit',
        merchant: 'Starbucks'
      },
      { categoryAvgPiastres: { dining: 15000 }, merchantCountThisWeek: {} }
    )
    expect(tags).toMatchObject({ actionTag: 'keep', reasonKey: 'withinUsual' })
  })
})
