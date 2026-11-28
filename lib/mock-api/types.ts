import type { ReasonKey, ReasonParams } from '@/lib/sms/rule-tagger'

import type { Locale, Mode, Plan } from '@/types/enums'

/** What the in-browser "database" stores (dates as ISO strings). */
export type UserRecord = {
  aiCallsThisMonth: number
  /** "2026-11": the AI counter resets when the Cairo month changes. */
  aiUsageMonth: string
  /** Only the last 4 characters; the key itself stays in sessionStorage. */
  apiKeyLast4: null | string
  hasApiKey: boolean
  id: string
  locale: Locale
  mode: Mode
  monthlyBudgetPiastres: number
  name: string
  onboarded: boolean
  plan: Plan
  /** Fake subscription (Phase 5): no card data is ever stored. */
  subscription: null | { renewsAt: string; startedAt: string }
}

export type SmsRecord = {
  body: string
  id: string
  parsed: boolean
  receivedAt: string
  sender: string
}

export type TaggedBy = 'ai' | 'rules'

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
  /** Which tagger produced the tags (AI plans, or the regex + rules path). */
  taggedBy: TaggedBy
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

export type BillStatus = 'active' | 'dismissed' | 'suggested'

export type BillRecord = {
  category: string
  dayOfMonth: number
  /** Found by recurring-bill detection (not added by the user). */
  detected: boolean
  id: string
  lastPaidAt: null | string
  merchant: string
  /**
   * active = tracked; suggested = detected, waiting for the user to accept;
   * dismissed = "not a bill" (never suggested again). Missing = active.
   */
  status?: BillStatus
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

export type AdviceSource = 'ai' | 'rules'

export type ChatMessageRecord = {
  createdAt: string
  id: string
  role: 'assistant' | 'user'
  /** 'ai' = model answer; 'rules' = built from the user's own numbers. */
  source: AdviceSource | null
  text: string
}

/** Advice cached until its key (day / month + locale + source) changes. */
export type CachedAdvice<T> = { key: string; source: AdviceSource; value: T }

export type MonthSummaryValue = { headline: string; points: string[] }

export type DemoState = {
  advisor: {
    chat: ChatMessageRecord[]
    summaries: Record<string, CachedAdvice<MonthSummaryValue>>
    tip: CachedAdvice<string> | null
  }
  bills: BillRecord[]
  budgets: BudgetRecord[]
  goals: GoalRecord[]
  notifications: NotificationRecord[]
  /** Dedupe keys for "send once" alerts, e.g. `budget_80:dining:2026-11`. */
  sentKeys: string[]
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
