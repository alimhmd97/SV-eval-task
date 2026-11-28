import { processSms } from '@/lib/sms/process'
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

/**
 * Raw SMS → stored SMS + transactions, using the regex parser and rule
 * tagger. `history` is the user's recent transactions (for "usual" amounts).
 */
export function ingestSms(
  messages: { body: string; receivedAt: Date; sender?: string }[],
  existing: TransactionRecord[],
  t: Translator
) {
  const since = Date.now() - 31 * DAY_MS
  const history = toHistory(
    existing.filter((r) => Date.parse(r.occurredAt) >= since)
  )
  const sms: SmsRecord[] = []
  const transactions: TransactionRecord[] = []

  for (const message of messages) {
    const tx = processSms(message, history, (key, params) =>
      t(`tags.reasons.${key}`, params as never)
    )
    const smsId = newId('sms')
    sms.push({
      body: message.body,
      id: smsId,
      parsed: !!tx,
      receivedAt: message.receivedAt.toISOString(),
      sender: message.sender ?? 'Pasted'
    })
    if (!tx || !isCategory(tx.category)) continue

    transactions.push({
      ...tx,
      id: newId('tx'),
      note: null,
      occurredAt: tx.occurredAt.toISOString(),
      reasonParams: JSON.parse(tx.reasonParams),
      smsId
    })
    history.push(...toHistory([transactions[transactions.length - 1]]))
  }

  return { sms, transactions }
}
