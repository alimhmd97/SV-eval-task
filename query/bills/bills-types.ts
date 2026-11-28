export type Bill = {
  category: string
  dayOfMonth: number
  daysUntilDue: number
  id: string
  lastPaidAt: null | string
  merchant: string
  nextDueAt: string
  paidThisCycle: boolean
  usualAmountPiastres: number
}
