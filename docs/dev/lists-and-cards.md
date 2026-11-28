# Lists and Cards (replaces data tables)

The admin dashboard uses `useDataTable` + `DataTable` + columns files. On mobile we keep the **same separation of concerns** but render **cards**, not rows and columns:

| Dashboard | Flous AI |
| --- | --- |
| `components/columns/x-columns.tsx` (column defs) | `_feature/components/x-card.tsx` (one card) |
| `useDataTable({ queryOptions })` | `useInfiniteList(infiniteQueryOptions)` |
| `DataTable` with pagination | `CardList` with infinite scroll + skeleton footer |
| `DataTableToolbar` (search, filters, create) | `ListHeader`: search, filter chips, "Filters" sheet; create = FAB |
| `useRowActions` + row menu + delete dialog | swipe actions + long-press action sheet + confirm sheet |
| URL params via nuqs | same: filters in the URL with `nuqs` |

## 1. Generic hook — `hooks/use-infinite-list.ts`

```ts
'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

// Pass the result of an infiniteQueryOptions factory from query/
export function useInfiniteList<T>(options: { queryKey: QueryKey }) {
  const query = useInfiniteQuery(options as ListOptions<T>)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const items = (query.data?.pages ?? []).flatMap(
    (p) => (p as API<CursorPage<T>>).data?.items ?? []
  )

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && query.hasNextPage && !query.isFetchingNextPage)
          query.fetchNextPage()
      },
      { rootMargin: '400px' } // load before the user reaches the end
    )
    io.observe(el)
    return () => io.disconnect()
  }, [query.hasNextPage, query.isFetchingNextPage, query.fetchNextPage])

  return { ...query, items, sentinelRef }
}
```

## 2. Generic list — `components/list/card-list.tsx`

```tsx
'use client'

import { EmptyState } from './empty-state'
import { ListError } from './list-error'
import { ListSkeleton } from './list-skeleton'

type Props<T> = {
  empty: { action?: React.ReactNode; icon: React.ReactNode; text: string }
  error?: Error | null
  groupBy?: (item: T) => string // e.g. "Today", "Yesterday", "27 Nov"
  isFetchingNextPage?: boolean
  isPending: boolean
  items: T[]
  keyOf: (item: T) => string
  onRetry: () => void
  renderItem: (item: T) => React.ReactNode
  sentinelRef: React.RefObject<HTMLDivElement | null>
  skeleton?: React.ReactNode
}

export function CardList<T>(props: Props<T>) {
  const { error, groupBy, isPending, items, keyOf, renderItem } = props

  if (isPending) return props.skeleton ?? <ListSkeleton count={6} />
  if (error && !items.length)
    return <ListError message={error.message} onRetry={props.onRetry} />
  if (!items.length) return <EmptyState {...props.empty} />

  const groups = groupBy
    ? Object.entries(Object.groupBy(items, groupBy))
    : [['', items] as const]

  return (
    <div className="flex flex-col gap-4 pb-24">
      {groups.map(([label, group]) => (
        <section key={label}>
          {label && (
            <h3 className="text-muted-foreground bg-background/95 sticky top-0 z-[1] px-4 py-2 text-[13px] font-medium backdrop-blur">
              {label}
            </h3>
          )}
          <ul className="flex flex-col gap-2 px-4">
            {group!.map((item) => (
              <li key={keyOf(item)}>{renderItem(item)}</li>
            ))}
          </ul>
        </section>
      ))}
      <div ref={props.sentinelRef} />
      {props.isFetchingNextPage && <ListSkeleton count={2} />}
    </div>
  )
}
```

## 3. The card — `_activity/components/transaction-card.tsx`

A card shows what a table row would, arranged for a thumb and a glance:

```
┌─────────────────────────────────────────┐
│ [icon]  Talabat               − 450 EGP │  ← merchant + amount (big, tabular)
│         Food delivery · 21:40           │  ← category · time (secondary)
│         [Expensive] [Optional] [✂ Cut]  │  ← tag chips
│         4th delivery order this week    │  ← reason (1 line, ellipsis)
└─────────────────────────────────────────┘
```

```tsx
'use client'

import { useLocale, useTranslations } from 'next-intl'

import type { Transaction } from '@/query/transactions'

import { cn, formatEGP, formatTime } from '@/utils'

import { CategoryIcon } from '@/components/money/category-icon'
import { TagChip } from '@/components/money/tag-chip'
import { SwipeRow } from '@/components/list/swipe-row'

type Props = {
  onDelete: (t: Transaction) => void
  onEdit: (t: Transaction) => void
  onOpen: (t: Transaction) => void
  showTags: boolean // false in Simple mode
  tx: Transaction
}

export function TransactionCard({ onDelete, onEdit, onOpen, showTags, tx }: Props) {
  const t = useTranslations('activity.card')
  const locale = useLocale()
  const credit = tx.direction === 'credit'

  return (
    <SwipeRow
      endActions={[
        { label: t('edit'), onAction: () => onEdit(tx), tone: 'neutral' },
        { label: t('delete'), onAction: () => onDelete(tx), tone: 'danger' }
      ]}
      onLongPress={() => onEdit(tx)}
    >
      <button
        className="bg-card flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition active:scale-[0.98] active:bg-muted"
        onClick={() => onOpen(tx)}
        type="button"
      >
        <CategoryIcon category={tx.category} className="size-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-[15px] font-semibold">{tx.merchant}</p>
            <p
              className={cn(
                'shrink-0 text-[15px] font-semibold tabular-nums',
                credit && 'text-emerald-600'
              )}
            >
              {credit ? '+' : '−'} {formatEGP(tx.amountPiastres, locale)}
            </p>
          </div>
          <p className="text-muted-foreground text-[13px]">
            {tx.category} · {formatTime(tx.occurredAt, locale)}
          </p>
          {showTags && (
            <>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <TagChip kind="cost" value={tx.costTag} />
                <TagChip kind="need" value={tx.needTag} />
                <TagChip kind="action" value={tx.actionTag} />
              </div>
              {tx.reason && (
                <p className="text-muted-foreground mt-1.5 truncate text-[13px]">
                  {tx.reason}
                </p>
              )}
            </>
          )}
        </div>
      </button>
    </SwipeRow>
  )
}
```

## 4. The screen — wiring it together

```tsx
// app/(app)/activity/_activity/screens/activity-screen.tsx
'use client'

import { useMutation } from '@tanstack/react-query'
import { ReceiptText } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import {
  deleteTransactionMutationOptions,
  getTransactionsInfiniteQuery,
  type Transaction
} from '@/query/transactions'

import { useInfiniteList } from '@/hooks/use-infinite-list'
import { useMode } from '@/hooks/use-mode'

import { dayLabel } from '@/utils'

import { CardList } from '@/components/list/card-list'
import { PullToRefresh } from '@/components/list/pull-to-refresh'
import { ConfirmSheet } from '@/components/sheets/confirm-sheet'

import { ActivityFilterChips } from '../components/activity-filter-chips'
import { TransactionCard } from '../components/transaction-card'
import { TransactionDetailSheet } from '../components/transaction-detail-sheet'
import { useActivityFilters } from '../hooks/use-activity-filters'

export function ActivityScreen() {
  const t = useTranslations('activity')
  const { isDetailed } = useMode()
  const [filters] = useActivityFilters() // nuqs: ?tag=cut&bucket=wants
  const [open, setOpen] = useState<Transaction | null>(null)
  const [toDelete, setToDelete] = useState<Transaction | null>(null)
  const del = useMutation(deleteTransactionMutationOptions)

  const list = useInfiniteList<Transaction>(getTransactionsInfiniteQuery(filters))

  return (
    <PullToRefresh onRefresh={list.refetch}>
      <ActivityFilterChips />
      <CardList
        empty={{ icon: <ReceiptText />, text: t('empty') }}
        error={list.error}
        groupBy={(tx) => dayLabel(tx.occurredAt)}
        isFetchingNextPage={list.isFetchingNextPage}
        isPending={list.isPending}
        items={list.items}
        keyOf={(tx) => tx.id}
        onRetry={list.refetch}
        renderItem={(tx) => (
          <TransactionCard
            onDelete={setToDelete}
            onEdit={setOpen}
            onOpen={setOpen}
            showTags={isDetailed}
            tx={tx}
          />
        )}
        sentinelRef={list.sentinelRef}
      />
      <TransactionDetailSheet onOpenChange={() => setOpen(null)} tx={open} />
      <ConfirmSheet
        confirmLabel={t('delete.confirm')}
        description={t('delete.description', { merchant: toDelete?.merchant ?? '' })}
        onConfirm={() => toDelete && del.mutate(toDelete.id)}
        onOpenChange={() => setToDelete(null)}
        open={!!toDelete}
        title={t('delete.title')}
        tone="danger"
      />
    </PullToRefresh>
  )
}
```

## 5. Filters

- A horizontal, scrollable **chip row** under the app bar: `All · Cut · Review · Needs · Wants · Bills`. One tap to filter. Snap scrolling, no visible scrollbar.
- A "Filters" chip opens a **bottom sheet** for the rest (date presets, category, amount range) with "Apply" in a sticky bar and "Reset".
- State lives in the URL with `nuqs` (`useQueryStates`) so back/forward and refresh keep filters — same as the dashboard.

## 6. Other list types in the app

| List | Card content |
| --- | --- |
| Bills | merchant, usual amount, "due in 3 days" badge, paid/unpaid state |
| Budgets | category, progress bar (spent / limit), "80%" chip colored by state |
| Notifications inbox | icon, title, body (2 lines), relative time, unread dot; swipe to mark read |
| Top merchants (Insights) | rank number, merchant, total, count — no table |

## Rules

- Never `<table>` on mobile (< lg). On desktop a data list may render as a table (see `mobile-ux.md` → Desktop; example: `app/(app)/activity/_activity/components/transactions-table.tsx`). On cards: if data has many attributes, show the 3–4 that matter on the card and the rest in the detail sheet.
- Every list: skeleton, empty state, error with retry, pull-to-refresh, infinite scroll.
- Swipe actions must also be reachable without swiping (long-press sheet or detail sheet buttons) for accessibility.
- Keep scroll position when coming back from a detail sheet (sheets don't navigate away).
