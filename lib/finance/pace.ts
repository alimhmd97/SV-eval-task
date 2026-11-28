export type PaceState = 'careful' | 'good' | 'over'

export type PaceInput = {
  budgetPiastres: number
  dayOfMonth: number
  daysInMonth: number
  spentPiastres: number
}

export type Pace = {
  /** Positive: amount over budget (or projected over). */
  overPiastres: number
  pace: number
  projectedPiastres: number
  remainingPiastres: number
  /** Projected saving at month end when on pace. */
  savingPiastres: number
  state: PaceState
}

/**
 * Spending pace from product-spec.md:
 * pace = (spent / budget) / (dayOfMonth / daysInMonth)
 * projectedMonthEnd = spent / dayOfMonth * daysInMonth
 */
export function calculatePace({
  budgetPiastres,
  dayOfMonth,
  daysInMonth,
  spentPiastres
}: PaceInput): Pace {
  const day = Math.max(1, Math.min(dayOfMonth, daysInMonth))
  const projected = Math.round((spentPiastres / day) * daysInMonth)
  const remaining = budgetPiastres - spentPiastres

  if (budgetPiastres <= 0)
    return {
      overPiastres: 0,
      pace: 0,
      projectedPiastres: projected,
      remainingPiastres: 0,
      savingPiastres: 0,
      state: 'good'
    }

  const pace = spentPiastres / budgetPiastres / (day / daysInMonth)
  const lowLeft = remaining < budgetPiastres * 0.1

  let state: PaceState = 'good'
  if (pace > 1.1 || spentPiastres > budgetPiastres) state = 'over'
  else if (pace >= 0.9 || lowLeft) state = 'careful'

  return {
    overPiastres: Math.max(
      0,
      Math.max(spentPiastres, projected) - budgetPiastres
    ),
    pace: Math.round(pace * 100) / 100,
    projectedPiastres: projected,
    remainingPiastres: Math.max(0, remaining),
    savingPiastres: Math.max(0, budgetPiastres - projected),
    state
  }
}
