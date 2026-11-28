export type Bill = {
  category: string
  dayOfMonth: number
  /** Found by recurring-payment detection, not set up by the user. */
  detected: boolean
  daysUntilDue: number
  id: string
  lastPaidAt: null | string
  merchant: string
  nextDueAt: string
  paidThisCycle: boolean
  usualAmountPiastres: number
}
