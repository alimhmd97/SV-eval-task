'use client'

import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs'

import { BUCKETS, CATEGORIES, TAG_ACTIONS } from '@/types/enums'

export const RANGES = ['this', 'last', 'three'] as const

/**
 * Filters live in the URL (?q=talabat&range=this&tag=cut&bucket=wants&category=dining).
 * `q` is throttled so typing doesn't spam the history.
 */
export function useActivityFilters() {
  return useQueryStates({
    bucket: parseAsStringLiteral(BUCKETS),
    category: parseAsStringLiteral(CATEGORIES),
    q: parseAsString.withOptions({ throttleMs: 300 }),
    range: parseAsStringLiteral(RANGES),
    tag: parseAsStringLiteral(TAG_ACTIONS)
  })
}

export const NO_FILTERS = {
  bucket: null,
  category: null,
  q: null,
  range: null,
  tag: null
} as const
