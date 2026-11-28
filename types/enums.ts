export const LOCALES = ['en', 'ar'] as const
export type Locale = (typeof LOCALES)[number]

export const MODES = ['simple', 'detailed'] as const
export type Mode = (typeof MODES)[number]

export const PLANS = ['free', 'byok', 'sub'] as const
export type Plan = (typeof PLANS)[number]

export const BUCKETS = ['needs', 'wants', 'bills', 'savings'] as const
export type Bucket = (typeof BUCKETS)[number]

export const CHANNELS = ['bank', 'card', 'fawry', 'instapay', 'wallet'] as const
export type Channel = (typeof CHANNELS)[number]

export const DIRECTIONS = ['debit', 'credit'] as const
export type Direction = (typeof DIRECTIONS)[number]

export const TAG_COSTS = ['expensive', 'medium', 'normal'] as const
export type TagCost = (typeof TAG_COSTS)[number]

export const TAG_NEEDS = ['urgent', 'optional'] as const
export type TagNeed = (typeof TAG_NEEDS)[number]

export const TAG_ACTIONS = ['cut', 'review', 'keep'] as const
export type TagAction = (typeof TAG_ACTIONS)[number]

/** Category keys. Labels live in messages under `categories.<key>`. */
export const CATEGORIES = [
  'food_delivery',
  'dining',
  'groceries',
  'transport',
  'fuel',
  'rent',
  'utilities',
  'internet',
  'phone',
  'subscriptions',
  'shopping',
  'health',
  'transfer',
  'cash',
  'income',
  'other'
] as const
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_BUCKET: Record<Category, Bucket> = {
  cash: 'needs',
  dining: 'wants',
  food_delivery: 'wants',
  fuel: 'needs',
  groceries: 'needs',
  health: 'needs',
  income: 'savings',
  internet: 'bills',
  other: 'wants',
  phone: 'bills',
  rent: 'bills',
  shopping: 'wants',
  subscriptions: 'wants',
  transfer: 'needs',
  transport: 'needs',
  utilities: 'bills'
}

export const isCategory = (value: string): value is Category =>
  (CATEGORIES as readonly string[]).includes(value)
