'use client'

import { useState } from 'react'

import { SlidersHorizontal } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { useCloseOnHide } from '@/hooks/use-close-on-hide'

import { cn } from '@/utils'

import { useActivityFilters } from '../hooks/use-activity-filters'
import { ActivityFiltersSheet } from './activity-filters-sheet'

type Chip =
  | { key: 'all' }
  | { key: 'bills' | 'needs' | 'wants'; kind: 'bucket' }
  | { key: 'cut' | 'review'; kind: 'tag' }

const CHIPS: Chip[] = [
  { key: 'all' },
  { key: 'cut', kind: 'tag' },
  { key: 'review', kind: 'tag' },
  { key: 'needs', kind: 'bucket' },
  { key: 'wants', kind: 'bucket' },
  { key: 'bills', kind: 'bucket' }
]

const chipClass = (active: boolean) =>
  cn(
    'flex h-9 shrink-0 snap-start items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition active:scale-95',
    active
      ? 'border-primary bg-primary text-primary-foreground'
      : 'bg-card text-foreground'
  )

/** One-tap filters in a horizontal chip row; the rest live in a sheet. */
export function ActivityFilterChips() {
  const t = useTranslations('activity.filters')
  const [filters, setFilters] = useActivityFilters()
  const [sheetOpen, setSheetOpen] = useState(false)
  useCloseOnHide(() => setSheetOpen(false))

  const isActive = (chip: Chip) =>
    chip.key === 'all'
      ? !filters.tag && !filters.bucket && !filters.range
      : chip.kind === 'tag'
        ? filters.tag === chip.key
        : filters.bucket === chip.key

  const toggle = (chip: Chip) => {
    if (chip.key === 'all')
      return setFilters({ bucket: null, range: null, tag: null })
    if (chip.kind === 'tag')
      return setFilters({ tag: filters.tag === chip.key ? null : chip.key })
    return setFilters({ bucket: filters.bucket === chip.key ? null : chip.key })
  }

  return (
    <>
      <div className="no-scrollbar flex snap-x gap-2 overflow-x-auto px-4 py-2">
        <button
          aria-label={t('more')}
          className={chipClass(!!filters.range)}
          onClick={() => setSheetOpen(true)}
          type="button"
        >
          <SlidersHorizontal className="size-4" />
          {t('more')}
        </button>
        {CHIPS.map((chip) => (
          <button
            aria-pressed={isActive(chip)}
            className={chipClass(isActive(chip))}
            key={chip.key}
            onClick={() => toggle(chip)}
            type="button"
          >
            {t(chip.key)}
          </button>
        ))}
      </div>
      <ActivityFiltersSheet onOpenChange={setSheetOpen} open={sheetOpen} />
    </>
  )
}
