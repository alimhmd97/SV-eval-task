'use client'

import { useState } from 'react'

import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { useCloseOnHide } from '@/hooks/use-close-on-hide'

import { cn } from '@/utils'

import { NO_FILTERS, useActivityFilters } from '../hooks/use-activity-filters'
import { ActivityFiltersSheet } from './activity-filters-sheet'

const chipClass = (active: boolean) =>
  cn(
    'flex h-9 shrink-0 snap-start items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition active:scale-95',
    active
      ? 'border-primary bg-primary text-primary-foreground'
      : 'bg-card text-foreground'
  )

/**
 * Search by merchant + the 4 filters people use most (All, this month,
 * last month, "to cut"). Type and category live in the Filters sheet.
 */
export function ActivityFilterChips() {
  const t = useTranslations('activity.filters')
  const [filters, setFilters] = useActivityFilters()
  const [sheetOpen, setSheetOpen] = useState(false)
  useCloseOnHide(() => setSheetOpen(false))

  const sheetCount = [filters.bucket, filters.category].filter(Boolean).length
  const noFilters =
    !filters.q &&
    !filters.range &&
    !filters.tag &&
    !filters.bucket &&
    !filters.category

  return (
    <>
      <div className="px-4 pt-2">
        <label className="flex h-10 items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-ring/40">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <span className="sr-only">{t('search')}</span>
          <input
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
            enterKeyHint="search"
            onChange={(e) => setFilters({ q: e.target.value || null })}
            placeholder={t('search')}
            type="search"
            value={filters.q ?? ''}
          />
          {filters.q && (
            <button
              aria-label={t('clearSearch')}
              className="flex size-7 items-center justify-center rounded-full text-muted-foreground active:bg-muted"
              onClick={() => setFilters({ q: null })}
              type="button"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
      </div>
      <div className="no-scrollbar flex snap-x gap-2 overflow-x-auto px-4 py-2">
        <button
          className={chipClass(sheetCount > 0)}
          onClick={() => setSheetOpen(true)}
          type="button"
        >
          <SlidersHorizontal className="size-4" />
          {t('more')}
          {sheetCount > 0 && (
            <span className="tabular-nums">· {sheetCount}</span>
          )}
        </button>
        <button
          aria-pressed={noFilters}
          className={chipClass(noFilters)}
          onClick={() => setFilters(NO_FILTERS)}
          type="button"
        >
          {t('all')}
        </button>
        {(['this', 'last'] as const).map((range) => (
          <button
            aria-pressed={filters.range === range}
            className={chipClass(filters.range === range)}
            key={range}
            onClick={() =>
              setFilters({ range: filters.range === range ? null : range })
            }
            type="button"
          >
            {t(`range.${range}`)}
          </button>
        ))}
        <button
          aria-pressed={filters.tag === 'cut'}
          className={chipClass(filters.tag === 'cut')}
          onClick={() =>
            setFilters({ tag: filters.tag === 'cut' ? null : 'cut' })
          }
          type="button"
        >
          {t('toCut')}
        </button>
      </div>
      <ActivityFiltersSheet onOpenChange={setSheetOpen} open={sheetOpen} />
    </>
  )
}
