'use client'

import { useLocale } from 'next-intl'

import { cn, formatEGP } from '@/utils'

/** Money with tabular numbers; credits green with "+", debits "−". */
export function Amount({
  className,
  direction,
  piastres,
  whole
}: {
  className?: string
  direction?: 'credit' | 'debit'
  piastres: number
  whole?: boolean
}) {
  const locale = useLocale()
  const sign = direction === 'credit' ? '+ ' : direction === 'debit' ? '− ' : ''

  return (
    <span
      className={cn(
        'whitespace-nowrap tabular-nums',
        direction === 'credit' && 'text-success',
        className
      )}
      dir="ltr"
    >
      {sign}
      {formatEGP(piastres, locale, { whole })}
    </span>
  )
}
