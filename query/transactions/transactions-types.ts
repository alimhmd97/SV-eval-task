import type {
  Bucket,
  Category,
  Channel,
  Direction,
  TagAction,
  TagCost,
  TagNeed
} from '@/types/enums'

export type { Bucket, TagAction, TagCost, TagNeed }

export type Transaction = {
  actionTag: TagAction
  amountPiastres: number
  bucket: Bucket
  category: string
  channel: Channel
  costTag: TagCost
  direction: Direction
  id: string
  merchant: string
  needTag: TagNeed
  note: null | string
  occurredAt: string
  reason: string
  /** 'ai' when an AI plan tagged it; 'rules' = regex parser + rule tagger. */
  taggedBy: 'ai' | 'rules'
}

export type TransactionDetail = Transaction & { smsBody: null | string }

export type DateRange = 'last' | 'this' | 'three'

export type TransactionsParams = {
  bucket?: Bucket
  category?: Category
  limit?: number
  /** Merchant name contains (case-insensitive). */
  q?: string
  range?: DateRange
  tag?: TagAction
}

export type UpdateTransactionInput = Partial<
  Pick<Transaction, 'category' | 'note'>
> & { id: string }
