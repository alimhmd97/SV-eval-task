import type { PaceState } from '@/lib/finance/pace'

import type { Bill } from '@/query/bills'
import type { Budget } from '@/query/budgets'
import type { Goal } from '@/query/goals'
import type { NotificationItem } from '@/query/notifications'

import type { Locale, Mode, Plan } from '@/types/enums'

export type Me = {
  aiCallsThisMonth: number
  aiCap: number
  hasApiKey: boolean
  id: string
  locale: Locale
  mode: Mode
  monthlyBudgetPiastres: number
  name: string
  onboarded: boolean
  plan: Plan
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
