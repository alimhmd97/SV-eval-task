/** Budget alert levels from notifications.md (80% and 100% of a limit). */
export type ThresholdLevel = 80 | 100

const LEVELS: ThresholdLevel[] = [100, 80]

/** Percent of a limit used, rounded down so 79.9% never shows as 80%. */
export const percentUsed = (spentPiastres: number, limitPiastres: number) =>
  limitPiastres > 0 ? Math.floor((spentPiastres / limitPiastres) * 100) : 0

/**
 * The highest threshold crossed by going from `before` to `after` spending,
 * or null. Crossing straight past 80% to 100% reports only 100.
 */
export function crossedThreshold(
  beforePiastres: number,
  afterPiastres: number,
  limitPiastres: number
): null | ThresholdLevel {
  if (limitPiastres <= 0 || afterPiastres <= beforePiastres) return null
  const before = percentUsed(beforePiastres, limitPiastres)
  const after = percentUsed(afterPiastres, limitPiastres)
  return LEVELS.find((level) => before < level && after >= level) ?? null
}

/** Total monthly spending just went over the monthly budget. */
export const crossedMonthlyBudget = (
  beforePiastres: number,
  afterPiastres: number,
  budgetPiastres: number
) =>
  budgetPiastres > 0 &&
  beforePiastres <= budgetPiastres &&
  afterPiastres > budgetPiastres

export const BIG_PAYMENT_RATIO = 2

/**
 * "Unusual payment": a single debit above 2× the usual amount for its
 * category. Needs a usual amount (no history → never unusual).
 */
export function bigPaymentRatio(
  amountPiastres: number,
  usualPiastres: number | undefined
): null | number {
  if (!usualPiastres || usualPiastres <= 0) return null
  const ratio = amountPiastres / usualPiastres
  return ratio > BIG_PAYMENT_RATIO ? Math.round(ratio * 10) / 10 : null
}
