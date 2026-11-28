/** "2026-11": the AI usage counter resets when this changes (1st of month). */
export const usageMonthKey = (date: Date) =>
  new Intl.DateTimeFormat('en-CA', {
    month: '2-digit',
    timeZone: 'Africa/Cairo',
    year: 'numeric'
  })
    .format(date)
    .slice(0, 7)

export const AI_CAP_WARNING_PERCENT = 80

/** Usage meter state for the subscription's monthly AI question cap. */
export function aiUsage(used: number, cap: number) {
  const percent = cap > 0 ? Math.min(100, Math.round((used / cap) * 100)) : 0
  return {
    left: Math.max(0, cap - used),
    nearCap: percent >= AI_CAP_WARNING_PERCENT,
    overCap: cap > 0 && used >= cap,
    percent
  }
}

/** True when this question just crossed 80% of the cap (send ai_cap_80). */
export const crossedCapWarning = (before: number, after: number, cap: number) =>
  cap > 0 &&
  (before / cap) * 100 < AI_CAP_WARNING_PERCENT &&
  (after / cap) * 100 >= AI_CAP_WARNING_PERCENT
