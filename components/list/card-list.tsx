'use client'

import { cn } from '@/utils'

import { EmptyState } from './empty-state'
import { ListError } from './list-error'
import { ListSkeleton } from './list-skeleton'

type Props<T> = {
  empty: { action?: React.ReactNode; icon: React.ReactNode; text: string }
  error?: Error | null
  groupBy?: (item: T) => string // e.g. "Today", "Yesterday", "27 Nov"
  /** Sticky top for group labels; set it when the screen subheader is taller than one chip row. */
  groupTopClass?: string
  isFetchingNextPage?: boolean
  isPending: boolean
  items: T[]
  keyOf: (item: T) => string
  onRetry: () => void
  renderItem: (item: T) => React.ReactNode
  sentinelRef?: React.RefObject<HTMLDivElement | null>
  skeleton?: React.ReactNode
}

function group<T>(items: T[], by?: (item: T) => string) {
  if (!by) return [['', items]] as [string, T[]][]
  const map = new Map<string, T[]>()
  for (const item of items) {
    const key = by(item)
    map.set(key, [...(map.get(key) ?? []), item])
  }
  return [...map.entries()]
}

export function CardList<T>(props: Props<T>) {
  const {
    empty,
    error,
    groupBy,
    groupTopClass = 'top-[calc(56px+52px+env(safe-area-inset-top))]',
    isFetchingNextPage,
    isPending,
    items,
    keyOf,
    onRetry,
    renderItem,
    sentinelRef,
    skeleton
  } = props

  if (isPending) return skeleton ?? <ListSkeleton count={6} />
  if (error && !items.length)
    return <ListError message={error.message} onRetry={onRetry} />
  if (!items.length) return <EmptyState {...empty} />

  return (
    <div className="flex flex-col gap-4 pb-24">
      {error && <ListError compact message={error.message} onRetry={onRetry} />}
      {group(items, groupBy).map(([label, list]) => (
        <section key={label || 'all'}>
          {label && (
            <h3
              className={cn(
                'sticky z-[5] bg-background/95 px-4 py-2 text-[13px] font-medium text-muted-foreground backdrop-blur',
                groupTopClass
              )}
            >
              {label}
            </h3>
          )}
          <ul className="flex flex-col gap-2 px-4">
            {list.map((item) => (
              <li key={keyOf(item)}>{renderItem(item)}</li>
            ))}
          </ul>
        </section>
      ))}
      <div ref={sentinelRef} />
      {isFetchingNextPage && <ListSkeleton count={2} />}
    </div>
  )
}
