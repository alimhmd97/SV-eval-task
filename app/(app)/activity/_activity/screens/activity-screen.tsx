'use client'

import Link from 'next/link'
import { useState } from 'react'

import { useMutation } from '@tanstack/react-query'
import { ReceiptText, Settings2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import {
  deleteTransactionMutationOptions,
  getTransactionsInfiniteQuery,
  type Transaction
} from '@/query/transactions'

import { useCloseOnHide } from '@/hooks/use-close-on-hide'
import { useInfiniteList } from '@/hooks/use-infinite-list'
import { useMode } from '@/hooks/use-mode'

import { useUiStore } from '@/stores/ui-store'

import { dayLabel } from '@/utils'

import { CardList } from '@/components/list/card-list'
import { EmptyState } from '@/components/list/empty-state'
import { PullToRefresh } from '@/components/list/pull-to-refresh'
import { ConfirmSheet } from '@/components/sheets/confirm-sheet'
import { Fab } from '@/components/shell/fab'
import { Screen } from '@/components/shell/screen'
import { Button } from '@/components/ui/button'

import { ActivityFilterChips } from '../components/activity-filter-chips'
import { TransactionCard } from '../components/transaction-card'
import { TransactionDetailSheet } from '../components/transaction-detail-sheet'
import { useActivityFilters } from '../hooks/use-activity-filters'

export function ActivityScreen() {
  const t = useTranslations('activity')
  const tc = useTranslations('common')
  const tm = useTranslations('more')
  const locale = useLocale()
  const { isDetailed } = useMode()
  const [filters] = useActivityFilters() // nuqs: ?tag=cut&bucket=wants
  const [open, setOpen] = useState<null | Transaction>(null)
  const [editing, setEditing] = useState(false)
  const [toDelete, setToDelete] = useState<null | Transaction>(null)
  const openAddSms = useUiStore((s) => s.setAddSmsOpen)
  const del = useMutation(deleteTransactionMutationOptions)

  useCloseOnHide(() => {
    setOpen(null)
    setEditing(false)
    setToDelete(null)
  })

  const list = useInfiniteList<Transaction>(
    getTransactionsInfiniteQuery({
      bucket: filters.bucket ?? undefined,
      range: filters.range ?? undefined,
      tag: filters.tag ?? undefined
    })
  )

  if (!isDetailed)
    return (
      <Screen title={t('title')}>
        <EmptyState
          action={
            <Button asChild variant="outline">
              <Link href="/more/settings">
                <Settings2 />
                {tm('settings')}
              </Link>
            </Button>
          }
          icon={<ReceiptText />}
          text={t('simpleMode')}
        />
      </Screen>
    )

  return (
    <Screen
      fab={<Fab label={t('addSms')} onClick={() => openAddSms(true)} />}
      subheader={<ActivityFilterChips />}
      title={t('title')}
    >
      <PullToRefresh onRefresh={list.refetch}>
        <CardList
          empty={{
            action: (
              <Button onClick={() => openAddSms(true)}>
                {t('emptyAction')}
              </Button>
            ),
            icon: <ReceiptText />,
            text: t('empty')
          }}
          error={list.error}
          groupBy={(tx) =>
            dayLabel(tx.occurredAt, locale, {
              today: tc('today'),
              yesterday: tc('yesterday')
            })
          }
          isFetchingNextPage={list.isFetchingNextPage}
          isPending={list.isPending}
          items={list.items}
          keyOf={(tx) => tx.id}
          onRetry={list.refetch}
          renderItem={(tx) => (
            <TransactionCard
              onDelete={setToDelete}
              onEdit={(item) => {
                setOpen(item)
                setEditing(true)
              }}
              onOpen={setOpen}
              showTags={isDetailed}
              tx={tx}
            />
          )}
          sentinelRef={list.sentinelRef}
        />
      </PullToRefresh>
      <TransactionDetailSheet
        canEdit={isDetailed}
        editing={editing}
        onDelete={(tx) => {
          setOpen(null)
          setToDelete(tx)
        }}
        onEditingChange={setEditing}
        onOpenChange={(next) => !next && setOpen(null)}
        tx={open}
      />
      <ConfirmSheet
        confirmLabel={t('delete.confirm')}
        description={t('delete.description', {
          merchant: toDelete?.merchant ?? ''
        })}
        onConfirm={() => toDelete && del.mutate(toDelete.id)}
        onOpenChange={(next) => !next && setToDelete(null)}
        open={!!toDelete}
        title={t('delete.title')}
        tone="danger"
      />
    </Screen>
  )
}
