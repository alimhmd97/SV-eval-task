import type { ReasonKey, ReasonParams } from '@/lib/sms/rule-tagger'

import type { Locale, Mode, Plan } from '@/types/enums'

/** What the in-browser "database" stores (dates as ISO strings). */
export type UserRecord = {
  aiCallsThisMonth: number
  hasApiKey: boolean
  id: string
  locale: Locale
  mode: Mode
  monthlyBudgetPiastres: number
  name: string
  onboarded: boolean
  plan: Plan
}

export type SmsRecord = {
  body: string
  id: string
  parsed: boolean
  receivedAt: string
  sender: string
}

export type TransactionRecord = {
  actionTag: string
  amountPiastres: number
  bucket: string
  category: string
  channel: string
  costTag: string
  direction: string
  id: string
  merchant: string
  needTag: string
  note: null | string
  occurredAt: string
  reason: string
  reasonKey: null | ReasonKey
  reasonParams: ReasonParams
  smsId: null | string
}

export type BudgetRecord = {
  category: string
  id: string
  monthlyLimitPiastres: number
}

export type GoalRecord = {
  id: string
  name: string
  savedPiastres: number
  targetDate: string
  targetPiastres: number
}

export type BillRecord = {
  category: string
  dayOfMonth: number
  id: string
  lastPaidAt: null | string
  merchant: string
  usualAmountPiastres: number
}

export type NotificationRecord = {
  body: string
  createdAt: string
  id: string
  params: null | Record<string, number | string>
  readAt: null | string
  title: string
  type: string
}

export type DemoState = {
  bills: BillRecord[]
  budgets: BudgetRecord[]
  goals: GoalRecord[]
  notifications: NotificationRecord[]
  sms: SmsRecord[]
  transactions: TransactionRecord[]
  user: UserRecord
  version: number
}

export type MockRequest = {
  body?: unknown
  locale: Locale
  method: string
  params?: Record<string, unknown>
  path: string
}
