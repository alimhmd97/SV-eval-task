'use client'

import { useQuery } from '@tanstack/react-query'
import { MessageSquareText, Pencil, Trash2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { getTransactionByIdQuery, type Transaction } from '@/query/transactions'

import { formatDate } from '@/utils'

import { AiBadge } from '@/components/money/ai-badge'
import { Amount } from '@/components/money/amount'
import { CategoryIcon } from '@/components/money/category-icon'
import { TagChip } from '@/components/money/tag-chip'
import { BottomSheet } from '@/components/sheets/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import { EditTransactionForm } from '../forms/edit-transaction-form'

type Props = {
  canEdit: boolean
  editing: boolean
  onDelete: (tx: Transaction) => void
  onEditingChange: (editing: boolean) => void
  onOpenChange: (open: boolean) => void
  tx: null | Transaction
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 border-b py-2 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-end text-[15px] font-medium">{value}</span>
    </div>
  )
}

/** Everything a table row would show, plus the original SMS and actions. */
export function TransactionDetailSheet({
  canEdit,
  editing,
  onDelete,
  onEditingChange,
  onOpenChange,
  tx
}: Props) {
  const t = useTranslations('activity')
  const tCat = useTranslations('categories')
  const tCh = useTranslations('channels')
  const locale = useLocale()
  const detail = useQuery(getTransactionByIdQuery(tx?.id))
  // Keep the last transaction while the sheet animates closed
  const current = detail.data ?? tx

  return (
    <BottomSheet
      onOpenChange={(open) => {
        onOpenChange(open)
        if (!open) onEditingChange(false)
      }}
      open={!!tx}
      title={editing ? t('edit.title') : (current?.merchant ?? '')}
    >
      {current && editing ? (
        <EditTransactionForm
          onDone={() => onEditingChange(false)}
          tx={current}
        />
      ) : current ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <CategoryIcon category={current.category} className="size-12" />
            <Amount
              className="text-[28px] font-semibold"
              direction={current.direction}
              piastres={current.amountPiastres}
            />
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-medium text-muted-foreground">
              {t('detail.tags')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <TagChip kind="cost" value={current.costTag} />
              <TagChip kind="need" value={current.needTag} />
              <TagChip kind="action" value={current.actionTag} />
            </div>
            {current.reason && <p className="text-[15px]">{current.reason}</p>}
          </div>

          <div className="rounded-2xl border bg-card px-4">
            <Row
              label={t('detail.category')}
              value={tCat(current.category as never)}
            />
            <Row label={t('detail.channel')} value={tCh(current.channel)} />
            <Row
              label={t('detail.taggedBy')}
              value={
                current.taggedBy === 'ai' ? (
                  <AiBadge />
                ) : (
                  t('taggedBy.rules')
                )
              }
            />
            <Row
              label={t('detail.date')}
              value={formatDate(current.occurredAt, locale, {
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                month: 'short',
                year: 'numeric'
              })}
            />
            {current.note && (
              <Row label={t('detail.note')} value={current.note} />
            )}
          </div>

          <div className="flex flex-col gap-2">
            <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
              <MessageSquareText className="size-4" />
              {t('detail.sms')}
            </p>
            {detail.isPending ? (
              <Skeleton className="h-16 w-full" />
            ) : (
              detail.data?.smsBody && (
                <p
                  className="rounded-2xl bg-muted p-3 text-[13px] leading-relaxed"
                  dir="auto"
                >
                  {detail.data.smsBody}
                </p>
              )
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {canEdit && (
              <Button
                onClick={() => onEditingChange(true)}
                size="lg"
                variant="outline"
              >
                <Pencil />
                {t('detail.edit')}
              </Button>
            )}
            <Button
              className={canEdit ? '' : 'col-span-2'}
              onClick={() => onDelete(current)}
              size="lg"
              variant="outline"
            >
              <Trash2 className="text-destructive" />
              {t('detail.delete')}
            </Button>
          </div>
        </div>
      ) : null}
    </BottomSheet>
  )
}
