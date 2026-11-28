import type { PaceState } from './pace'

/**
 * Rule-based advice: the free plan's tip of the day, month summary and the
 * advisor's fallback answers when AI is off or unavailable. Pure — returns
 * message keys + params; money params are piastres (keys in MONEY_PARAMS).
 */
export type AdviceLine = {
  key: string
  params: Record<string, number | string>
}

export const MONEY_PARAMS = new Set([
  'amount',
  'budget',
  'diff',
  'projected',
  'saving',
  'spent',
  'total'
])

export type AdviceFacts = {
  budgetsOver: {
    category: string
    limitPiastres?: number
    percent: number
    spentPiastres?: number
  }[]
  categories: { count: number; key: string; totalPiastres: number }[]
  /** Food delivery orders in the last 7 days and their average. */
  delivery: { avgPiastres: number; countThisWeek: number }
  goal: null | {
    name: string
    percent: number
    reached: boolean
    requiredMonthlyPiastres: number
  }
  lastMonthPiastres: number
  month: {
    budgetPiastres: number
    dayOfMonth: number
    daysLeft: number
    overPiastres: number
    projectedPiastres: number
    remainingPiastres: number
    savingPiastres: number
    spentPiastres: number
    state: PaceState
    topCategory: null | string
  }
  nextBill: null | {
    amountPiastres: number
    daysUntilDue: number
    merchant: string
  }
  subscriptions: { amountPiastres: number; merchant: string }[]
  topMerchant: null | { count: number; merchant: string }
}

/** Every tip that applies to the user's data right now, most useful first. */
export function applicableTips(f: AdviceFacts): AdviceLine[] {
  const tips: AdviceLine[] = []

  if (f.delivery.countThisWeek >= 3)
    tips.push({
      key: 'deliveryWeek',
      params: {
        amount: Math.round((f.delivery.avgPiastres * 2) / 100) * 100,
        count: f.delivery.countThisWeek
      }
    })

  const over = f.budgetsOver[0]
  if (over)
    tips.push({
      key: 'categoryOver',
      params: { category: over.category, percent: over.percent }
    })

  if (f.month.state === 'over' && f.month.topCategory)
    tips.push({
      key: 'paceOver',
      params: {
        amount: f.month.overPiastres,
        category: f.month.topCategory
      }
    })

  const sub = f.subscriptions[0]
  if (sub)
    tips.push({
      key: 'subscription',
      params: { amount: sub.amountPiastres, merchant: sub.merchant }
    })

  if (
    f.goal &&
    !f.goal.reached &&
    f.month.savingPiastres < f.goal.requiredMonthlyPiastres
  )
    tips.push({
      key: 'goalGap',
      params: { amount: f.goal.requiredMonthlyPiastres, name: f.goal.name }
    })

  if (f.nextBill && f.nextBill.daysUntilDue <= 3)
    tips.push({
      key: 'billSoon',
      params: {
        amount: f.nextBill.amountPiastres,
        days: f.nextBill.daysUntilDue,
        merchant: f.nextBill.merchant
      }
    })

  if (f.month.state === 'good' && f.month.budgetPiastres > 0)
    tips.push({ key: 'onPace', params: { amount: f.month.savingPiastres } })

  return tips
}

const GENERIC_TIPS = ['generic0', 'generic1', 'generic2'] as const

/** Tip of the day: rotates through the applicable tips, one per day. */
export function pickTip(f: AdviceFacts, dayIndex: number): AdviceLine {
  const tips = applicableTips(f)
  if (!tips.length)
    return { key: GENERIC_TIPS[dayIndex % GENERIC_TIPS.length], params: {} }
  return tips[dayIndex % tips.length]
}

/** Month summary: a headline and up to 3 short points. */
export function monthSummary(f: AdviceFacts): {
  headline: AdviceLine
  points: AdviceLine[]
} {
  const { month } = f
  const headline: AdviceLine =
    month.budgetPiastres <= 0
      ? { key: 'spentNoBudget', params: { spent: month.spentPiastres } }
      : month.spentPiastres > month.budgetPiastres
        ? {
            key: 'over',
            params: {
              amount: month.spentPiastres - month.budgetPiastres,
              spent: month.spentPiastres
            }
          }
        : {
            key: 'under',
            params: {
              amount: month.budgetPiastres - month.spentPiastres,
              spent: month.spentPiastres
            }
          }

  const points: AdviceLine[] = []
  const top = f.categories[0]
  if (top && month.spentPiastres > 0)
    points.push({
      key: 'topCategory',
      params: {
        category: top.key,
        percent: Math.round((top.totalPiastres / month.spentPiastres) * 100)
      }
    })
  if (f.lastMonthPiastres > 0) {
    const diff = month.spentPiastres - f.lastMonthPiastres
    points.push({
      key: diff > 0 ? 'moreThanLast' : 'lessThanLast',
      params: { diff: Math.abs(diff) }
    })
  }
  if (f.topMerchant)
    points.push({
      key: 'topMerchant',
      params: { count: f.topMerchant.count, merchant: f.topMerchant.merchant }
    })
  return { headline, points: points.slice(0, 3) }
}

export type AdvisorIntent =
  'bills' | 'budget' | 'goal' | 'overview' | 'save' | 'spending'

const INTENTS: [AdvisorIntent, RegExp][] = [
  ['save', /sav|cut|reduce|وفر|توفير|اوفر|أوفر|اقلل|أقلل|قلل/i],
  ['bills', /bill|due|rent|internet|فاتور|فواتير|ايجار|إيجار/i],
  ['goal', /goal|target|emergency|هدف|الهدف|طوارئ/i],
  ['budget', /budget|pace|left|limit|ميزاني|باقي|متبقي|حد/i],
  ['spending', /spend|spent|most|categor|where|صرف|صرفت|انفق|أنفق|فين/i]
]

export const detectIntent = (question: string): AdvisorIntent =>
  INTENTS.find(([, re]) => re.test(question))?.[0] ?? 'overview'

/** Fallback advisor answer built from the user's own numbers. */
export function answerQuestion(question: string, f: AdviceFacts): AdviceLine[] {
  const intent = detectIntent(question)
  const { month } = f
  const pace: AdviceLine =
    month.budgetPiastres <= 0
      ? { key: 'noBudget', params: { spent: month.spentPiastres } }
      : {
          key: `pace.${month.state}`,
          params: {
            amount:
              month.state === 'over'
                ? month.overPiastres
                : month.state === 'careful'
                  ? month.remainingPiastres
                  : month.savingPiastres,
            days: month.daysLeft,
            projected: month.projectedPiastres
          }
        }

  if (intent === 'save') {
    const tips = applicableTips(f).filter((t) => t.key !== 'onPace')
    return tips.length
      ? [{ key: 'saveIntro', params: {} }, ...tips.slice(0, 2)]
      : [{ key: 'saveNone', params: {} }, pace]
  }
  if (intent === 'bills')
    return f.nextBill
      ? [
          {
            key: 'nextBill',
            params: {
              amount: f.nextBill.amountPiastres,
              days: f.nextBill.daysUntilDue,
              merchant: f.nextBill.merchant
            }
          }
        ]
      : [{ key: 'noBills', params: {} }]
  if (intent === 'goal')
    return f.goal
      ? [
          {
            key: f.goal.reached ? 'goalReached' : 'goal',
            params: {
              amount: f.goal.requiredMonthlyPiastres,
              name: f.goal.name,
              percent: f.goal.percent
            }
          }
        ]
      : [{ key: 'noGoal', params: {} }]
  if (intent === 'spending') {
    const lines: AdviceLine[] = f.categories.slice(0, 3).map((c, i) => ({
      key: 'categoryLine',
      params: { category: c.key, rank: i + 1, total: c.totalPiastres }
    }))
    return lines.length
      ? [
          { key: 'spendingIntro', params: { spent: month.spentPiastres } },
          ...lines
        ]
      : [{ key: 'noSpending', params: {} }]
  }
  if (intent === 'budget') return [pace]
  return [
    { key: 'overview', params: { spent: month.spentPiastres } },
    pace,
    ...applicableTips(f).slice(0, 1)
  ]
}
