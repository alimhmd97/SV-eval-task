export type SavingsProgress = {
  monthsLeft: number
  percent: number
  reached: boolean
  requiredMonthlyPiastres: number
}

/** Calendar months from `now` to `targetDate`, at least 1. */
export function monthsUntil(targetDate: Date, now: Date) {
  const months =
    (targetDate.getUTCFullYear() - now.getUTCFullYear()) * 12 +
    (targetDate.getUTCMonth() - now.getUTCMonth()) +
    (targetDate.getUTCDate() >= now.getUTCDate() ? 0 : -1)
  return Math.max(1, months)
}

/** Progress and "save X per month to reach it". */
export function savingsProgress(
  goal: { savedPiastres: number; targetDate: Date; targetPiastres: number },
  now: Date
): SavingsProgress {
  const left = Math.max(0, goal.targetPiastres - goal.savedPiastres)
  const monthsLeft = monthsUntil(goal.targetDate, now)
  return {
    monthsLeft,
    percent:
      goal.targetPiastres > 0
        ? Math.min(
            100,
            Math.round((goal.savedPiastres / goal.targetPiastres) * 100)
          )
        : 0,
    reached: left === 0,
    requiredMonthlyPiastres: Math.ceil(left / monthsLeft / 100) * 100
  }
}
