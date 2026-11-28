'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import { getMeQuery, updateMeMutationOptions } from '@/query/me'

import type { Mode } from '@/types/enums'

import { Segmented } from '@/components/form/segmented-control-field'

/** Simple / Detailed — optimistic, so tabs and screens switch instantly. */
export function ModeToggle() {
  const t = useTranslations('more.mode')
  const { data: me } = useQuery(getMeQuery())
  const update = useMutation(updateMeMutationOptions)

  return (
    <div className="flex flex-col gap-2">
      <Segmented<Mode>
        label={t('label')}
        onChange={(mode) => mode !== me?.mode && update.mutate({ mode })}
        options={[
          { label: t('simple'), value: 'simple' },
          { label: t('detailed'), value: 'detailed' }
        ]}
        value={me?.mode ?? 'simple'}
      />
      <p className="px-1 text-[13px] text-muted-foreground">{t('hint')}</p>
    </div>
  )
}
