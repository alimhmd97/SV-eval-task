export type InsightsRange = 'last' | 'this'

export type Insights = {
  byBucket: { key: string; totalPiastres: number }[]
  byCategory: { key: string; totalPiastres: number }[]
  compare: { lastPiastres: number; thisPiastres: number }
  daily: { date: string; spentPiastres: number }[]
  monthStart: string
  topMerchants: { count: number; merchant: string; totalPiastres: number }[]
  totalPiastres: number
}
