'use client'

import { useLocale } from 'next-intl'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'

import { formatDate, formatEGP } from '@/utils'

type Point = { date: string; spentPiastres: number }

/** Daily spending bars. Tap a bar to see the amount (no hover-only UI). */
export function DailyBars({
  data,
  height = 140
}: {
  data: Point[]
  height?: number
}) {
  const locale = useLocale()
  const rows = data.map((d) => ({
    day: formatDate(d.date, locale, { day: 'numeric' }),
    egp: d.spentPiastres / 100,
    label: formatDate(d.date, locale, { day: 'numeric', month: 'short' })
  }))

  return (
    <div dir="ltr" style={{ height }}>
      <ResponsiveContainer height="100%" width="100%">
        <BarChart data={rows} margin={{ bottom: 0, left: 0, right: 0, top: 8 }}>
          <XAxis
            axisLine={false}
            dataKey="day"
            fontSize={11}
            interval="preserveStartEnd"
            reversed={locale === 'ar'}
            tickLine={false}
          />
          <Tooltip
            content={({ active, payload }) => {
              const row = payload?.[0]?.payload as
                (typeof rows)[number] | undefined
              if (!active || !row) return null
              return (
                <div className="rounded-lg border bg-popover px-2.5 py-1.5 text-[12px] shadow-sm">
                  <p className="text-muted-foreground">{row.label}</p>
                  <p className="font-semibold tabular-nums">
                    {formatEGP(row.egp * 100, locale, { whole: true })}
                  </p>
                </div>
              )
            }}
            cursor={{ fill: 'var(--muted)' }}
            trigger="click"
          />
          <Bar dataKey="egp" fill="var(--chart-1)" radius={[6, 6, 2, 2]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
