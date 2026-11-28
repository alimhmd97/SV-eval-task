import {
  NOTIFICATION_CATALOG,
  type NotificationParams,
  type NotificationType
} from './catalog'

/** Facts from the user's current data that notifications are built from. */
export type NotificationContext = {
  ai: { cap: number; resetAt: string; used: number }
  bigPayment: null | { amountPiastres: number; merchant: string; times: number }
  /** Category budgets, most used first. */
  budgets: {
    category: string
    limitPiastres: number
    percent: number
    spentPiastres: number
  }[]
  goal: null | {
    percent: number
    requiredMonthlyPiastres: number
    savedPiastres: number
    targetPiastres: number
  }
  lastDebit: null | {
    actionTag: string
    amountPiastres: number
    merchant: string
  }
  lastMonth: {
    monthStart: string
    savedPiastres: number
    spentPiastres: number
  }
  missedBill: null | { merchant: string }
  month: {
    budgetPiastres: number
    daysLeft: number
    overPiastres: number
    projectedPiastres: number
    spentPiastres: number
    topCategory: null | string
  }
  nextBill: null | { amountPiastres: number; merchant: string }
  reviewSubscription: null | { amountPiastres: number; merchant: string }
  tip: null | string
}

type Builder = (ctx: NotificationContext) => NotificationParams | null

const BUILDERS: Record<NotificationType, Builder> = {
  ai_cap_80: ({ ai }) => ({
    cap: ai.cap,
    date: ai.resetAt,
    used: Math.max(ai.used, Math.ceil(ai.cap * 0.8))
  }),
  big_payment: ({ bigPayment }) =>
    bigPayment && {
      amount: bigPayment.amountPiastres,
      merchant: bigPayment.merchant,
      times: bigPayment.times
    },
  bill_due_1d: ({ nextBill }) =>
    nextBill && {
      amount: nextBill.amountPiastres,
      merchant: nextBill.merchant
    },
  bill_due_3d: ({ nextBill }) =>
    nextBill && {
      amount: nextBill.amountPiastres,
      merchant: nextBill.merchant
    },
  bill_missed: ({ missedBill }) =>
    missedBill && { merchant: missedBill.merchant },
  budget_80: ({ budgets, month }) => {
    const b =
      budgets.find((x) => x.percent >= 80 && x.percent < 100) ?? budgets[0]
    return (
      b && {
        category: b.category,
        days: month.daysLeft,
        limit: b.limitPiastres,
        spent: Math.max(b.spentPiastres, Math.round(b.limitPiastres * 0.8))
      }
    )
  },
  budget_100: ({ budgets }) => {
    const b = budgets[0]
    return (
      b && {
        category: b.category,
        limit: b.limitPiastres,
        spent: Math.max(b.spentPiastres, b.limitPiastres)
      }
    )
  },
  goal_behind: ({ goal }) => goal && { amount: goal.requiredMonthlyPiastres },
  goal_progress: ({ goal }) =>
    goal && {
      percent: Math.max(25, Math.floor(goal.percent / 25) * 25),
      saved: goal.savedPiastres,
      target: goal.targetPiastres
    },
  month_summary: ({ lastMonth }) =>
    lastMonth.spentPiastres > 0
      ? {
          month: lastMonth.monthStart,
          saved: lastMonth.savedPiastres,
          spent: lastMonth.spentPiastres
        }
      : null,
  monthly_over: ({ month }) =>
    month.budgetPiastres > 0
      ? {
          amount: Math.max(month.overPiastres, 1),
          category: month.topCategory ?? 'other'
        }
      : null,
  pace_warning: ({ month }) =>
    month.budgetPiastres > 0
      ? {
          budget: month.budgetPiastres,
          projected: Math.max(month.projectedPiastres, month.budgetPiastres)
        }
      : null,
  sms_captured: ({ lastDebit }) =>
    lastDebit && {
      amount: lastDebit.amountPiastres,
      merchant: lastDebit.merchant,
      tag: lastDebit.actionTag
    },
  subscription_unused: ({ reviewSubscription }) =>
    reviewSubscription && {
      amount: reviewSubscription.amountPiastres,
      merchant: reviewSubscription.merchant
    },
  tip_of_day: ({ tip }) => (tip ? { text: tip } : null)
}

/**
 * Params for a notification, from real data where possible, else the
 * catalog example. The simulator and the real triggers both call this, so
 * they never drift.
 */
export function buildNotification(
  type: NotificationType,
  ctx: NotificationContext
): { params: NotificationParams; real: boolean } {
  const params = BUILDERS[type](ctx)
  return params
    ? { params, real: true }
    : { params: NOTIFICATION_CATALOG[type].example, real: false }
}
