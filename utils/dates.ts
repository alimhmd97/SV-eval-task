export const CAIRO_TZ = 'Africa/Cairo'

const DAY_MS = 24 * 60 * 60 * 1000

type Locale = 'ar' | 'en'

const intlLocale = (locale: string) =>
  locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'

/** Year, month (1-12), day, hour and minute of a date as seen in Cairo. */
export function cairoParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
    minute: 'numeric',
    month: 'numeric',
    timeZone: CAIRO_TZ,
    year: 'numeric'
  }).formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0)

  return {
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    month: get('month'),
    year: get('year')
  }
}

/** Converts a wall-clock time in Cairo to a UTC Date (handles DST). */
export function cairoToUtc(
  year: number,
  month: number,
  day: number,
  hour = 12,
  minute = 0
) {
  const guess = Date.UTC(year, month - 1, day, hour, minute)
  const seen = cairoParts(new Date(guess))
  const seenUtc = Date.UTC(
    seen.year,
    seen.month - 1,
    seen.day,
    seen.hour,
    seen.minute
  )
  return new Date(guess - (seenUtc - guess))
}

/** Midnight (Cairo) of the day containing `date`, as a UTC Date. */
export function startOfCairoDay(date: Date) {
  const p = cairoParts(date)
  return cairoToUtc(p.year, p.month, p.day, 0, 0)
}

/** First day of the Cairo month containing `date`, offset by `monthDelta`. */
export function startOfCairoMonth(date: Date, monthDelta = 0) {
  const p = cairoParts(date)
  const d = new Date(Date.UTC(p.year, p.month - 1 + monthDelta, 1))
  return cairoToUtc(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 0, 0)
}

export const daysInMonth = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

export const isSameCairoDay = (a: Date, b: Date) =>
  startOfCairoDay(a).getTime() === startOfCairoDay(b).getTime()

export function formatTime(value: Date | string, locale: string) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    timeZone: CAIRO_TZ
  }).format(new Date(value))
}

export function formatDate(
  value: Date | string,
  locale: string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }
) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    ...options,
    timeZone: CAIRO_TZ
  }).format(new Date(value))
}

export const formatMonth = (value: Date | string, locale: string) =>
  formatDate(value, locale, { month: 'long' })

type DayLabels = { today: string; yesterday: string }

/** "Today", "Yesterday" or "27 Nov" for grouping list items. */
export function dayLabel(
  value: Date | string,
  locale: Locale | string,
  labels: DayLabels,
  now = new Date()
) {
  const diff = cairoDaysBetween(new Date(value), now)
  if (diff === 0) return labels.today
  if (diff === 1) return labels.yesterday
  return formatDate(value, locale, {
    day: 'numeric',
    month: 'short',
    weekday: 'short'
  })
}

/** Whole days from `from` to `to` in Cairo calendar days. */
export const cairoDaysBetween = (from: Date, to: Date) =>
  Math.round(
    (startOfCairoDay(to).getTime() - startOfCairoDay(from).getTime()) / DAY_MS
  )
