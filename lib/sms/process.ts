import { parseSms, type SmsInput } from './regex-parser'
import {
  buildTaggerContext,
  type HistoryItem,
  type ReasonKey,
  type ReasonParams,
  tagTransaction
} from './rule-tagger'

type ReasonTranslator = (key: ReasonKey, params: ReasonParams) => string

export type ProcessedTransaction = {
  actionTag: string
  amountPiastres: number
  bucket: string
  category: string
  channel: string
  costTag: string
  direction: string
  merchant: string
  needTag: string
  occurredAt: Date
  reason: string
  reasonKey: ReasonKey
  reasonParams: string
}

/**
 * SMS → transaction row (regex parser + rule tagger), or null when the SMS is
 * not a transaction. Pure: history and translation are passed in.
 */
export function processSms(
  sms: SmsInput,
  history: HistoryItem[],
  translateReason: ReasonTranslator
): null | ProcessedTransaction {
  const parsed = parseSms(sms)
  if (!parsed.isTransaction) return null

  const tags = tagTransaction(
    parsed,
    buildTaggerContext(history, parsed.occurredAt)
  )

  return {
    actionTag: tags.actionTag,
    amountPiastres: parsed.amountPiastres,
    bucket: tags.bucket,
    category: parsed.category,
    channel: parsed.channel,
    costTag: tags.costTag,
    direction: parsed.direction,
    merchant: parsed.merchant,
    needTag: tags.needTag,
    occurredAt: parsed.occurredAt,
    reason: translateReason(tags.reasonKey, tags.reasonParams),
    reasonKey: tags.reasonKey,
    reasonParams: JSON.stringify(tags.reasonParams)
  }
}
