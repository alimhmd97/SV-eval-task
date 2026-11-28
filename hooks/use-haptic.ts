'use client'

/** Light haptic tick on important confirms (Android only, guarded). */
export const haptic = (ms = 10) => {
  if (typeof navigator !== 'undefined') navigator.vibrate?.(ms)
}
