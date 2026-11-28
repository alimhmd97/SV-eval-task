'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import type { Transaction } from '@/query/transactions'

import { formatTime } from '@/utils'

import { SwipeRow } from '@/components/list/swipe-row'
import { AiBadge } from '@/components/money/ai-badge'
import { Amount } from '@/components/money/amount'
import { CategoryIcon } from '@/components/money/category-icon'
import { TagChip } from '@/components/money/tag-chip'

type Props = {
  onDelete: (t: Transaction) => void
  onEdit: (t: Transaction) => void
  onOpen: (t: Transaction) => void
  showTags: boolean // false in Simple mode
  tx: Transaction
}

export function TransactionCard({
  onDelete,
  onEdit,
  onOpen,
  showTags,
  tx
}: Props) {
  const t = useTranslations('activity.card')
  const tCat = useTranslations('categories')
  const locale = useLocale()

  return (
    <SwipeRow
      endActions={[
        {
          icon: <Pencil className="size-5" />,
          label: t('edit'),
          onAction: () => onEdit(tx),
          tone: 'neutral'
        },
        {
          icon: <Trash2 className="size-5" />,
          label: t('delete'),
          onAction: () => onDelete(tx),
          tone: 'danger'
        }
      ]}
      onLongPress={() => onEdit(tx)}
    >
      <button
        className="flex w-full items-start gap-3 rounded-2xl border bg-card p-4 text-start transition active:scale-[0.98] active:bg-muted"
        onClick={() => onOpen(tx)}
        type="button"
      >
        <CategoryIcon category={tx.category} className="size-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-[15px] font-semibold">{tx.merchant}</p>
            <Amount
              className="shrink-0 text-[15px] font-semibold"
              direction={tx.direction}
              piastres={tx.amountPiastres}
            />
          </div>
          <p className="text-[13px] text-muted-foreground">
            {tCat(tx.category as never)} · {formatTime(tx.occurredAt, locale)}
          </p>
          {showTags && (
            <>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <TagChip kind="cost" value={tx.costTag} />
                <TagChip kind="need" value={tx.needTag} />
                <TagChip kind="action" value={tx.actionTag} />
                {tx.taggedBy === 'ai' && <AiBadge />}
              </div>
              {tx.reason && (
                <p className="mt-1.5 truncate text-[13px] text-muted-foreground">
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
