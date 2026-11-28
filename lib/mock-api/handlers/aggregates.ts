import { startOfCairoDay } from '@/utils/dates'

import type { TransactionRecord } from '../types'

/** Debit rows in [from, to), the base of every spending number. */
export const debitsBetween = (
  rows: TransactionRecord[],
  from: Date,
  to?: Date
) =>
  rows.filter((r) => {
    const time = Date.parse(r.occurredAt)
    return (
      r.direction === 'debit' &&
      time >= from.getTime() &&
      (!to || time < to.getTime())
    )
  })

export const sum = (rows: TransactionRecord[]) =>
  rows.reduce((total, r) => total + r.amountPiastres, 0)

export function totalsBy(
  rows: TransactionRecord[],
  key: 'bucket' | 'category' | 'merchant'
) {
  const map = new Map<string, { count: number; totalPiastres: number }>()
  for (const r of rows) {
    const entry = map.get(r[key]) ?? { count: 0, totalPiastres: 0 }
    entry.count += 1
    entry.totalPiastres += r.amountPiastres
    map.set(r[key], entry)
  }
  return [...map.entries()]
    .map(([k, v]) => ({ key: k, ...v }))
    .sort((a, b) => b.totalPiastres - a.totalPiastres)
}

/** One entry per Cairo day from `from` for `days` days (zero-filled). */
export function dailyTotals(
  rows: TransactionRecord[],
  from: Date,
  days: number
) {
  const out: { date: string; spentPiastres: number }[] = []
  const index = new Map<number, number>()
  let cursor = startOfCairoDay(from)
  for (let i = 0; i < days; i++) {
    index.set(cursor.getTime(), i)
    out.push({ date: cursor.toISOString(), spentPiastres: 0 })
    // +26h then snap to the day start: safe across DST changes
    cursor = startOfCairoDay(new Date(cursor.getTime() + 26 * 3_600_000))
  }
  for (const r of rows) {
    const i = index.get(startOfCairoDay(new Date(r.occurredAt)).getTime())
    if (i !== undefined) out[i].spentPiastres += r.amountPiastres
  }
  return out
}
