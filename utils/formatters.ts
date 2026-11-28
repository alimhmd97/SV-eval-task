const NUMBER = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const WHOLE = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

/** Western digits in both languages; currency after the number. */
export function formatEGP(
  piastres: number,
  locale: string,
  { whole = false }: { whole?: boolean } = {}
) {
  const egp = piastres / 100
  const value =
    whole || Number.isInteger(egp) ? WHOLE.format(egp) : NUMBER.format(egp)
  return `${value} ${locale === 'ar' ? 'ج.م' : 'EGP'}`
}

/** "1,250.5" → piastres; empty / invalid → NaN. */
export const egpToPiastres = (value: string) => {
  const n = Number(value.replace(/,/g, ''))
  return value.trim() === '' || Number.isNaN(n)
    ? Number.NaN
    : Math.round(n * 100)
}

/** Thousands separators for a money input value (on blur). */
export const formatAmountInput = (value: string) => {
  const n = Number(value.replace(/,/g, ''))
  if (value.trim() === '' || Number.isNaN(n)) return value
  return NUMBER.format(n)
}

export const formatPercent = (value: number) => `${Math.round(value)}%`
