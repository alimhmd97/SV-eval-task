'use client'

import { useState } from 'react'

import { useTranslations } from 'next-intl'

import type { TagAction } from '@/types/enums'

import { Segmented } from '@/components/form/segmented-control-field'
import { BottomSheet } from '@/components/sheets/bottom-sheet'
import { Button } from '@/components/ui/button'

import { RANGES, useActivityFilters } from '../hooks/use-activity-filters'

type Range = (typeof RANGES)[number]
type Draft = { range: '' | Range; tag: '' | TagAction }

/** Extra filters: date presets and action tag, with Apply / Reset. */
export function ActivityFiltersSheet({
  onOpenChange,
  open
}: {
  onOpenChange: (open: boolean) => void
  open: boolean
}) {
  const t = useTranslations('activity.filters')
  const [filters, setFilters] = useActivityFilters()
  const [draft, setDraft] = useState<Draft>({ range: '', tag: '' })

  return (
    <BottomSheet
      onOpenChange={(next) => {
        if (next)
          setDraft({ range: filters.range ?? '', tag: filters.tag ?? '' })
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
          <p className="text-sm font-medium">{t('tag')}</p>
          <Segmented<'' | TagAction>
            label={t('tag')}
            onChange={(tag) => setDraft((d) => ({ ...d, tag }))}
            options={[
              { label: t('all'), value: '' },
              { label: t('cut'), value: 'cut' },
              { label: t('review'), value: 'review' },
              { label: t('keep'), value: 'keep' }
            ]}
            value={draft.tag}
          />
        </div>
        <div className="sticky bottom-0 -mx-4 grid grid-cols-2 gap-2 border-t bg-background/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
          <Button
            onClick={() => {
              setFilters({ bucket: null, range: null, tag: null })
              onOpenChange(false)
            }}
            size="lg"
            variant="outline"
          >
            {t('reset')}
          </Button>
          <Button
            onClick={() => {
              setFilters({ range: draft.range || null, tag: draft.tag || null })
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
