/**
 * Notification catalog (docs/business/notifications.md) as data. Text lives in
 * messages under `notifications.catalog.<type>.label|title|body|when|short`;
 * a notification stores its type + params and is translated on read.
 */
export const NOTIFICATION_TYPES = [
  'sms_captured',
  'budget_80',
  'budget_100',
  'monthly_over',
  'pace_warning',
  'big_payment',
  'bill_due_3d',
  'bill_due_1d',
  'bill_missed',
  'subscription_unused',
  'goal_progress',
  'goal_behind',
  'tip_of_day',
  'month_summary',
  'ai_cap_80'
] as const

export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

export type NotificationIcon =
  | 'alert'
  | 'bill'
  | 'bot'
  | 'chart'
  | 'gauge'
  | 'goal'
  | 'receipt'
  | 'repeat'
  | 'tip'
  | 'zap'

export type NotificationParams = Record<string, number | string>

export type CatalogEntry = {
  /** Where tapping the banner / inbox card goes. */
  deepLink: string
  /** Body params used when there's no real data to build from. */
  example: NotificationParams
  icon: NotificationIcon
  /** 'detailed' types are hidden in Simple mode. */
  modes: 'both' | 'detailed'
  type: NotificationType
}

export const NOTIFICATION_CATALOG: Record<NotificationType, CatalogEntry> = {
  ai_cap_80: {
    deepLink: '/more/plans',
    example: { cap: 50, date: '', used: 40 },
    icon: 'bot',
    modes: 'both',
    type: 'ai_cap_80'
  },
  big_payment: {
    deepLink: '/activity',
    example: { amount: 210_000, merchant: 'Carrefour', times: 3 },
    icon: 'zap',
    modes: 'detailed',
    type: 'big_payment'
  },
  bill_due_1d: {
    deepLink: '/goals',
    example: { amount: 55_000, merchant: 'WE Internet' },
    icon: 'bill',
    modes: 'both',
    type: 'bill_due_1d'
  },
  bill_due_3d: {
    deepLink: '/goals',
    example: { amount: 55_000, merchant: 'WE Internet' },
    icon: 'bill',
    modes: 'both',
    type: 'bill_due_3d'
  },
  bill_missed: {
    deepLink: '/goals',
    example: { merchant: 'Electricity' },
    icon: 'alert',
    modes: 'detailed',
    type: 'bill_missed'
  },
  budget_80: {
    deepLink: '/goals',
    example: {
      category: 'food_delivery',
      days: 9,
      limit: 300_000,
      spent: 240_000
    },
    icon: 'gauge',
    modes: 'detailed',
    type: 'budget_80'
  },
  budget_100: {
    deepLink: '/goals',
    example: { category: 'food_delivery', limit: 300_000, spent: 300_000 },
    icon: 'alert',
    modes: 'both',
    type: 'budget_100'
  },
  goal_behind: {
    deepLink: '/goals',
    example: { amount: 250_000 },
    icon: 'goal',
    modes: 'both',
    type: 'goal_behind'
  },
  goal_progress: {
    deepLink: '/goals',
    example: { percent: 50, saved: 1_000_000, target: 2_000_000 },
    icon: 'goal',
    modes: 'both',
    type: 'goal_progress'
  },
  month_summary: {
    deepLink: '/insights?range=last',
    example: { month: '', saved: 80_000, spent: 920_000 },
    icon: 'chart',
    modes: 'both',
    type: 'month_summary'
  },
  monthly_over: {
    deepLink: '/home',
    example: { amount: 80_000, category: 'food_delivery' },
    icon: 'alert',
    modes: 'both',
    type: 'monthly_over'
  },
  pace_warning: {
    deepLink: '/home',
    example: { budget: 1_000_000, projected: 1_240_000 },
    icon: 'gauge',
    modes: 'detailed',
    type: 'pace_warning'
  },
  sms_captured: {
    deepLink: '/activity',
    example: { amount: 45_000, merchant: 'Talabat', tag: 'cut' },
    icon: 'receipt',
    modes: 'both',
    type: 'sms_captured'
  },
  subscription_unused: {
    deepLink: '/activity?tag=review',
    example: { amount: 24_000, merchant: 'Netflix' },
    icon: 'repeat',
    modes: 'detailed',
    type: 'subscription_unused'
  },
  tip_of_day: {
    deepLink: '/home',
    example: { text: '' },
    icon: 'tip',
    modes: 'both',
    type: 'tip_of_day'
  }
}

export const isNotificationType = (value: string): value is NotificationType =>
  (NOTIFICATION_TYPES as readonly string[]).includes(value)

/** Simple mode only shows notifications marked "both". */
export const visibleInMode = (type: string, mode: 'detailed' | 'simple') =>
  mode === 'detailed' ||
  !isNotificationType(type) ||
  NOTIFICATION_CATALOG[type].modes === 'both'

/** Param keys holding piastres (formatted as EGP when displayed). */
export const NOTIFICATION_MONEY_PARAMS = new Set([
  'amount',
  'budget',
  'limit',
  'projected',
  'saved',
  'spent',
  'target'
])
