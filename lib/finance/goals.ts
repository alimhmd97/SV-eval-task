/** Milestones from notifications.md: 25%, 50%, 75% and 100% of a goal. */
export const GOAL_MILESTONES = [25, 50, 75, 100] as const
export type GoalMilestone = (typeof GOAL_MILESTONES)[number]

/** The highest milestone reached so far (or null below 25%). */
export const goalMilestone = (percent: number): GoalMilestone | null =>
  [...GOAL_MILESTONES].reverse().find((m) => percent >= m) ?? null

/** The milestone crossed between two percents, if any. */
export function crossedMilestone(
  beforePercent: number,
  afterPercent: number
): GoalMilestone | null {
  const after = goalMilestone(afterPercent)
  return after &&
    after !== goalMilestone(beforePercent) &&
    afterPercent > beforePercent
    ? after
    : null
}

export const GOAL_CHECK_DAY = 20

/**
 * Behind on a goal: from the 20th, this month's projected saving (budget minus
 * projected spending) is below the monthly amount the goal needs.
 */
export function goalBehind({
  dayOfMonth,
  projectedSavingPiastres,
  reached,
  requiredMonthlyPiastres
}: {
  dayOfMonth: number
  projectedSavingPiastres: number
  reached: boolean
  requiredMonthlyPiastres: number
}) {
  if (reached || dayOfMonth < GOAL_CHECK_DAY) return null
  const gap = requiredMonthlyPiastres - projectedSavingPiastres
  return gap > 0 ? { gapPiastres: gap } : null
}
