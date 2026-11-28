'use client'

import { parseAsStringLiteral, useQueryStates } from 'nuqs'

import { BUCKETS, TAG_ACTIONS } from '@/types/enums'

export const RANGES = ['this', 'last', 'three'] as const

/** Filters live in the URL (?tag=cut&bucket=wants&range=this). */
export function useActivityFilters() {
  return useQueryStates({
    bucket: parseAsStringLiteral(BUCKETS),
    range: parseAsStringLiteral(RANGES),
    tag: parseAsStringLiteral(TAG_ACTIONS)
  })
}
