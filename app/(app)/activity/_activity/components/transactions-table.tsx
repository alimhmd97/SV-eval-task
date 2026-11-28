'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import type { Transaction } from '@/query/transactions'

import { cn, formatDate, formatTime } from '@/utils'

import { AiBadge } from '@/components/money/ai-badge'
import { Amount } from '@/components/money/amount'
import { CategoryIcon } from '@/components/money/category-icon'
import { TagChip } from '@/components/money/tag-chip'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

type Props = {
  onDelete: (t: Transaction) => void
  onEdit: (t: Transaction) => void
  onOpen: (t: Transaction) => void
  showTags: boolean
  transactions: Transaction[]
}

/** Header cells: bordered columns (edge admin DataTable look). */
const head = 'h-13 border-s bg-muted/40 first:border-s-0'

/**
 * Desktop (lg+) view of Activity: a real table. Mobile keeps the card list.
 * Row click opens the detail panel; edit / delete are visible buttons
 * (no hover-only UI).
 */
export function TransactionsTable({
  onDelete,
  onEdit,
  onOpen,
  showTags,
  transactions
}: Props) {
  const t = useTranslations('activity')
  const tCat = useTranslations('categories')
  const locale = useLocale()

  return (
    <div className="w-full overflow-hidden rounded-xl border bg-background">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className={cn(head, 'w-36')}>
                {t('detail.date')}
              </TableHead>
              <TableHead className={head}>{t('table.merchant')}</TableHead>
              <TableHead className={cn(head, 'w-40')}>
                {t('detail.category')}
              </TableHead>
              {showTags && (
                <TableHead className={head}>{t('detail.tags')}</TableHead>
              )}
              <TableHead className={cn(head, 'w-32 text-end')}>
                {t('table.amount')}
              </TableHead>
              <TableHead className={cn(head, 'w-24 text-center')}>
                {t('table.actions')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => (
              <TableRow
                className="cursor-pointer"
                key={tx.id}
                onClick={() => onOpen(tx)}
              >
                <TableCell className="whitespace-nowrap">
                  <p className="font-medium tabular-nums">
                    {formatDate(tx.occurredAt, locale)}
                  </p>
                  <p className="text-[12px] text-muted-foreground tabular-nums">
                    {formatTime(tx.occurredAt, locale)}
                  </p>
                </TableCell>
                <TableCell>
                  <button
                    className="flex max-w-64 items-center gap-2.5 text-start"
                    onClick={(e) => {
                      e.stopPropagation()
                      onOpen(tx)
                    }}
                    type="button"
                  >
                    <CategoryIcon
                      category={tx.category}
                      className="size-8 shrink-0"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {tx.merchant}
                      </span>
                      {tx.reason && (
                        <span className="block truncate text-[12px] text-muted-foreground">
                          {tx.reason}
                        </span>
                      )}
                    </span>
                  </button>
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {tCat(tx.category as never)}
                </TableCell>
                {showTags && (
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      <TagChip kind="cost" value={tx.costTag} />
                      <TagChip kind="need" value={tx.needTag} />
                      <TagChip kind="action" value={tx.actionTag} />
                      {tx.taggedBy === 'ai' && <AiBadge />}
                    </div>
                  </TableCell>
                )}
                <TableCell className="text-end whitespace-nowrap">
                  <Amount
                    className="font-semibold"
                    direction={tx.direction}
                    piastres={tx.amountPiastres}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-1">
                    <button
                      aria-label={t('card.edit')}
                      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      onClick={(e) => {
                        e.stopPropagation()
                        onEdit(tx)
                      }}
                      type="button"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      aria-label={t('card.delete')}
                      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(tx)
                      }}
                      type="button"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
