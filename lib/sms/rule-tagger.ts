import {
  type Bucket,
  type Category,
  CATEGORY_BUCKET,
  type Direction,
  type TagAction,
  type TagCost,
  type TagNeed
} from '@/types/enums'

const DAY_MS = 86_400_000

export const REASON_KEYS = [
  'aboveUsual',
  'essentialBill',
  'essentialNeed',
  'income',
  'nthThisWeek',
  'subscription',
  'transfer',
  'withinUsual'
] as const
export type ReasonKey = (typeof REASON_KEYS)[number]
export type ReasonParams = Record<string, number | string>

export type TaggerInput = {
  amountPiastres: number
  category: Category
  direction: Direction
  merchant: string
}

export type TaggerContext = {
  /** Average debit amount per category over the last 30 days. */
  categoryAvgPiastres: Partial<Record<Category, number>>
  /** Debits per merchant in the 7 days before this transaction. */
  merchantCountThisWeek: Record<string, number>
}

export type Tags = {
  actionTag: TagAction
  bucket: Bucket
  costTag: TagCost
  needTag: TagNeed
  reasonKey: ReasonKey
  reasonParams: ReasonParams
}

export type HistoryItem = TaggerInput & { occurredAt: Date }

/** Builds the tagger context from past transactions, as of `at`. */
export function buildTaggerContext(
  history: HistoryItem[],
  at: Date
): TaggerContext {
  const monthAgo = at.getTime() - 30 * DAY_MS
  const weekAgo = at.getTime() - 7 * DAY_MS
  const sums: Partial<Record<Category, { count: number; total: number }>> = {}
  const merchantCountThisWeek: Record<string, number> = {}

  for (const item of history) {
    const time = item.occurredAt.getTime()
    if (item.direction !== 'debit' || time >= at.getTime()) continue
    if (time >= monthAgo) {
      const entry = (sums[item.category] ??= { count: 0, total: 0 })
      entry.count += 1
      entry.total += item.amountPiastres
    }
    if (time >= weekAgo)
      merchantCountThisWeek[item.merchant] =
        (merchantCountThisWeek[item.merchant] ?? 0) + 1
  }

  const categoryAvgPiastres: TaggerContext['categoryAvgPiastres'] = {}
  for (const [category, entry] of Object.entries(sums))
    categoryAvgPiastres[category as Category] = Math.round(
      entry.total / entry.count
    )

  return { categoryAvgPiastres, merchantCountThisWeek }
}

function costOf(amount: number, bucket: Bucket, avg?: number): TagCost {
  if (!avg)
    return bucket === 'wants' && amount >= 150_000 ? 'expensive' : 'normal'
  const ratio = amount / avg
  if (ratio >= 1.5) return 'expensive'
  if (ratio >= 1.15) return 'medium'
  return 'normal'
}

const timesUsual = (amount: number, avg?: number) =>
  avg ? Math.round((amount / avg) * 10) / 10 : 2

/**
 * Rule-based Cost / Need / Action tags for a transaction. Used for the free
 * plan and as the AI fallback. Reasons are message keys so they translate.
 */
export function tagTransaction(tx: TaggerInput, ctx: TaggerContext): Tags {
  const bucket = CATEGORY_BUCKET[tx.category]

  if (tx.direction === 'credit')
    return {
      actionTag: 'keep',
      bucket: 'savings',
      costTag: 'normal',
      needTag: 'urgent',
      reasonKey: 'income',
      reasonParams: {}
    }

  const avg = ctx.categoryAvgPiastres[tx.category]
  const costTag = costOf(tx.amountPiastres, bucket, avg)
  const needTag: TagNeed = bucket === 'wants' ? 'optional' : 'urgent'
  const nth = (ctx.merchantCountThisWeek[tx.merchant] ?? 0) + 1
  const base = { bucket, costTag, needTag }
  const above = {
    reasonKey: 'aboveUsual' as const,
    reasonParams: { times: timesUsual(tx.amountPiastres, avg) }
  }

  if (bucket === 'bills')
    return {
      ...base,
      actionTag: 'keep',
      reasonKey: 'essentialBill',
      reasonParams: {}
    }

  if (tx.category === 'subscriptions')
    return {
      ...base,
      actionTag: 'review',
      reasonKey: 'subscription',
      reasonParams: {}
    }

  if (tx.category === 'transfer')
    return {
      ...base,
      actionTag: 'keep',
      reasonKey: 'transfer',
      reasonParams: {}
    }

  if (bucket === 'needs')
    return costTag === 'expensive'
      ? { ...base, actionTag: 'review', ...above }
      : {
          ...base,
          actionTag: 'keep',
          reasonKey: 'essentialNeed',
          reasonParams: {}
        }

  if (nth >= 3)
    return {
      ...base,
      actionTag: 'cut',
      reasonKey: 'nthThisWeek',
      reasonParams: { count: nth, merchant: tx.merchant }
    }
  if (costTag === 'expensive') return { ...base, actionTag: 'cut', ...above }
  if (costTag === 'medium') return { ...base, actionTag: 'review', ...above }
  return {
    ...base,
    actionTag: 'keep',
    reasonKey: 'withinUsual',
    reasonParams: {}
  }
}
