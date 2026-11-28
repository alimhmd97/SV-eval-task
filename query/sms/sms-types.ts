import type { Bill } from '@/query/bills'
import type { NotificationItem } from '@/query/notifications'
import type { Transaction } from '@/query/transactions'

export type ParseSmsInput = {
  messages: { body: string; receivedAt?: string; sender?: string }[]
}

export type ParseSmsResult = {
  /** Set when an AI plan couldn't reach the AI and the rules were used. */
  aiFallback: boolean
  /** Recurring payments first noticed by this import — ask the user. */
  billSuggestions: Bill[]
  created: Transaction[]
  ignored: number
  /** Alerts the real app would push now (banner + inbox). */
  notifications: NotificationItem[]
  taggedBy: 'ai' | 'mixed' | 'rules'
}
