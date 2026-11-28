'use client'

import { useLocale, useTranslations } from 'next-intl'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'

import { formatEGP, formatPercent } from '@/utils'

const COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'var(--chart-6)'
]

type Slice = { key: string; totalPiastres: number }

/** Top 5 slices + "Other". Legend is a list, so it works without hover. */
export function CategoryDonut({
  kind,
  slices,
  totalPiastres
}: {
  kind: 'buckets' | 'categories'
  slices: Slice[]
  totalPiastres: number
}) {
  const t = useTranslations('insights.donut')
  const tAll = useTranslations()
  const locale = useLocale()

  const top = slices.slice(0, 5)
  const rest = slices.slice(5).reduce((s, x) => s + x.totalPiastres, 0)
  const data = [
    ...top,
    ...(rest ? [{ key: 'other', totalPiastres: rest }] : [])
  ]
  const label = (key: string) => tAll(`${kind}.${key}` as never)

  return (
    <section className="rounded-3xl border bg-card p-5">
      <h2 className="text-sm font-medium">{t('title')}</h2>
      <div className="relative mx-auto mt-2 size-48" dir="ltr">
        <ResponsiveContainer height="100%" width="100%">
          <PieChart>
            <Pie
              cornerRadius={4}
              data={data}
              dataKey="totalPiastres"
              innerRadius="68%"
              isAnimationActive={false}
              nameKey="key"
              outerRadius="100%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((d, i) => (
                <Cell fill={COLORS[i % COLORS.length]} key={d.key} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[12px] text-muted-foreground">
            {t('total')}
          </span>
          <span className="text-lg font-semibold tabular-nums">
            {formatEGP(totalPiastres, locale, { whole: true })}
          </span>
        </div>
      </div>
      <ul className="mt-4 flex flex-col gap-1">
        {data.map((d, i) => (
          <li
            className="flex min-h-9 items-center gap-3 text-[15px]"
            key={d.key}
          >
            <span
              aria-hidden
              className="size-3 shrink-0 rounded-full"
              style={{ background: COLORS[i % COLORS.length] }}
            />
            <span className="flex-1 truncate">{label(d.key)}</span>
            <span className="text-[13px] text-muted-foreground tabular-nums">
              {formatPercent(
                totalPiastres ? (d.totalPiastres / totalPiastres) * 100 : 0
              )}
            </span>
            <span className="w-24 text-end font-medium tabular-nums">
              {formatEGP(d.totalPiastres, locale, { whole: true })}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
