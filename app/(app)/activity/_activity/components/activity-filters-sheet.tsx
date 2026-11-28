'use client'

import { useState } from 'react'

import { useTranslations } from 'next-intl'

import { type Bucket, CATEGORIES, type Category } from '@/types/enums'

import { cn } from '@/utils'

import { Segmented } from '@/components/form/segmented-control-field'
import { CategoryIcon } from '@/components/money/category-icon'
import { BottomSheet } from '@/components/sheets/bottom-sheet'
import { Button } from '@/components/ui/button'

import { RANGES, useActivityFilters } from '../hooks/use-activity-filters'

type Range = (typeof RANGES)[number]
type Type = Exclude<Bucket, 'savings'>
type Draft = { bucket: '' | Type; category: '' | Category; range: '' | Range }

const TYPES: Type[] = ['needs', 'wants', 'bills']

/** Date, type and category, with Apply / Reset. Search and "to cut" stay on the chips. */
export function ActivityFiltersSheet({
  onOpenChange,
  open
}: {
  onOpenChange: (open: boolean) => void
  open: boolean
}) {
  const t = useTranslations('activity.filters')
  const tCat = useTranslations('categories')
  const [filters, setFilters] = useActivityFilters()
  const [draft, setDraft] = useState<Draft>({
    bucket: '',
    category: '',
    range: ''
  })

  return (
    <BottomSheet
      onOpenChange={(next) => {
        if (next)
          setDraft({
            bucket: (filters.bucket as Type | null) ?? '',
            category: filters.category ?? '',
            range: filters.range ?? ''
          })
        onOpenChange(next)
      }}
      open={open}
      title={t('sheetTitle')}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">{t('range.label')}</p>
          <Segmented<'' | Range>
            label={t('range.label')}
            onChange={(range) => setDraft((d) => ({ ...d, range }))}
            options={[
              { label: t('all'), value: '' },
              ...RANGES.map((r) => ({ label: t(`range.${r}`), value: r }))
            ]}
            value={draft.range}
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">{t('type')}</p>
          <Segmented<'' | Type>
            label={t('type')}
            onChange={(bucket) => setDraft((d) => ({ ...d, bucket }))}
            options={[
              { label: t('all'), value: '' },
              ...TYPES.map((b) => ({ label: t(b), value: b }))
            ]}
            value={draft.bucket}
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">{t('category')}</p>
          <div className="flex flex-wrap gap-2">
            {(['', ...CATEGORIES] as const).map((c) => {
              const active = draft.category === c
              return (
                <button
                  aria-pressed={active}
                  className={cn(
                    'flex h-9 items-center gap-1.5 rounded-full border ps-1.5 pe-3 text-sm font-medium transition active:scale-95',
                    !c && 'ps-3',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-card'
                  )}
                  key={c || 'all'}
                  onClick={() => setDraft((d) => ({ ...d, category: c }))}
                  type="button"
                >
                  {c && <CategoryIcon category={c} className="size-6" />}
                  {c ? tCat(c as never) : t('all')}
                </button>
              )
            })}
          </div>
        </div>
        <div className="sticky bottom-0 -mx-4 grid grid-cols-2 gap-2 border-t bg-background/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
          <Button
            onClick={() => {
              setFilters({ bucket: null, category: null, range: null })
              onOpenChange(false)
            }}
            size="lg"
            variant="outline"
          >
            {t('reset')}
          </Button>
          <Button
            onClick={() => {
              setFilters({
                bucket: draft.bucket || null,
                category: draft.category || null,
                range: draft.range || null
              })
              onOpenChange(false)
            }}
            size="lg"
          >
            {t('apply')}
          </Button>
        </div>
      </div>
    </BottomSheet>
  )
}
