'use client'

import { useQuery } from '@tanstack/react-query'

import { getMeQuery } from '@/query/me'

/** Simple / Detailed mode from the current user (prefetched in the shell). */
export function useMode() {
  const { data: me } = useQuery(getMeQuery())
  const mode = me?.mode ?? 'simple'
  return { isDetailed: mode === 'detailed', isSimple: mode === 'simple', mode }
}
