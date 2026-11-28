'use client'

import { useEffect, useRef } from 'react'

import {
  type InfiniteData,
  type QueryKey,
  useInfiniteQuery,
  type UseInfiniteQueryOptions
} from '@tanstack/react-query'

import type { AxiosError } from 'axios'

type ListOptions<T> = UseInfiniteQueryOptions<
  API<CursorPage<T>>,
  AxiosError<API>,
  InfiniteData<API<CursorPage<T>>, string | undefined>,
  QueryKey,
  string | undefined
>

/** Pass the result of an infiniteQueryOptions factory from query/. */
export function useInfiniteList<T>(options: { queryKey: QueryKey }) {
  const query = useInfiniteQuery(options as ListOptions<T>)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = query

  const items = (query.data?.pages ?? []).flatMap((p) => p.data?.items ?? [])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasNextPage && !isFetchingNextPage)
          fetchNextPage()
      },
      { rootMargin: '400px' } // load before the user reaches the end
    )
    io.observe(el)
    return () => io.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return { ...query, items, sentinelRef }
}
