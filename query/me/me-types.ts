import type { PaceState } from '@/lib/finance/pace'

import type { Bill } from '@/query/bills'
import type { Budget } from '@/query/budgets'
import type { Goal } from '@/query/goals'
import type { NotificationItem } from '@/query/notifications'

import type { Locale, Mode, Plan } from '@/types/enums'

export type Me = {
  aiCallsThisMonth: number
  aiCap: number
  /** AI tagging + advice are on (sub, or byok with a key this session). */
  aiEnabled: boolean
  apiKeyLast4: null | string
  /** A BYOK key was saved but the browser session that held it ended. */
  apiKeyNeedsReentry: boolean
  hasApiKey: boolean
  id: string
  locale: Locale
  mode: Mode
  monthlyBudgetPiastres: number
  name: string
  onboarded: boolean
  plan: Plan
  subscription: null | { renewsAt: string; startedAt: string }
}

export type UpdateMeInput = Partial<
  Pick<Me, 'locale' | 'mode' | 'monthlyBudgetPiastres' | 'name' | 'onboarded'>
>

export type MonthSummary = {
  budgetPiastres: number
  dayOfMonth: number
  daysInMonth: number
  daysLeft: number
  overPiastres: number
  /** Month-end spending at the current daily rate. */
  projectedPiastres: number
  remainingPiastres: number
  savingPiastres: number
  spentPiastres: number
  state: PaceState
  topCategory: null | string
}

export type HomeSummary = {
  alerts: NotificationItem[]
  bills: Bill[]
  budgets: Budget[]
  daily: { date: string; spentPiastres: number }[]
  goal: Goal | null
  month: MonthSummary
}
