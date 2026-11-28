import type { AiTag } from '@/lib/ai/schemas'
import { processSms } from '@/lib/sms/process'
import { parseSms } from '@/lib/sms/regex-parser'
import type { HistoryItem } from '@/lib/sms/rule-tagger'

import { type Category, isCategory } from '@/types/enums'

import { newId } from './ids'

import type { Translator } from './translator'
import type { SmsRecord, TransactionRecord } from './types'

const DAY_MS = 86_400_000

export const toHistory = (rows: TransactionRecord[]): HistoryItem[] =>
  rows
    .filter((r) => isCategory(r.category))
    .map((r) => ({
      amountPiastres: r.amountPiastres,
      category: r.category as Category,
      direction: r.direction === 'credit' ? 'credit' : 'debit',
      merchant: r.merchant,
      occurredAt: new Date(r.occurredAt)
    }))

type IncomingSms = { body: string; receivedAt: Date; sender?: string }

/** A validated AI tag → transaction fields (date comes from the SMS). */
function fromAi(
  tag: Extract<AiTag, { is_transaction: true }>,
  message: IncomingSms
) {
  const parsed = parseSms(message)
  return {
    actionTag: tag.action_tag,
    amountPiastres: Math.round(tag.amount_egp * 100),
    bucket: tag.bucket,
    category: tag.category,
    channel: tag.channel,
    costTag: tag.cost_tag,
    direction: tag.direction,
    merchant: tag.merchant,
    needTag: tag.need_tag,
    occurredAt: parsed.isTransaction ? parsed.occurredAt : message.receivedAt,
    reason: tag.reason,
    reasonKey: null,
    reasonParams: {},
    taggedBy: 'ai' as const
  }
}

/**
 * Raw SMS → stored SMS + transactions. `aiTags[i]` (AI plans) wins when it is
 * set; `undefined` means "no valid AI answer" → regex parser + rule tagger.
 * `history` is the user's recent transactions (for "usual" amounts).
 */
export function ingestSms(
  messages: IncomingSms[],
  existing: TransactionRecord[],
  t: Translator,
  aiTags: (AiTag | undefined)[] = []
) {
  const since = Date.now() - 31 * DAY_MS
  const history = toHistory(
    existing.filter((r) => Date.parse(r.occurredAt) >= since)
  )
  const sms: SmsRecord[] = []
  const transactions: TransactionRecord[] = []

  messages.forEach((message, i) => {
    const ai = aiTags[i]
    const rules = () => {
      const tx = processSms(message, history, (key, params) =>
        t(`tags.reasons.${key}`, params as never)
      )
      return tx && isCategory(tx.category)
        ? {
            ...tx,
            reasonParams: JSON.parse(tx.reasonParams),
            taggedBy: 'rules' as const
          }
        : null
    }
    const tx = ai ? (ai.is_transaction ? fromAi(ai, message) : null) : rules()

    const smsId = newId('sms')
    sms.push({
      body: message.body,
      id: smsId,
      parsed: !!tx,
      receivedAt: message.receivedAt.toISOString(),
      sender: message.sender ?? 'Pasted'
    })
    if (!tx) return

    const record: TransactionRecord = {
      ...tx,
      id: newId('tx'),
      note: null,
      occurredAt: tx.occurredAt.toISOString(),
      smsId
    }
    transactions.push(record)
    history.push(...toHistory([record]))
  })

  return { sms, transactions }
}
