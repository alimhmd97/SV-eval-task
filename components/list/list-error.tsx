'use client'

import { CloudAlert, RotateCw } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/utils'

import { Button } from '@/components/ui/button'

/** Short message + "Try again". `compact` sits above stale data. */
export function ListError({
  className,
  compact,
  message,
  onRetry
}: {
  className?: string
  compact?: boolean
  message?: string
  onRetry: () => void
}) {
  const t = useTranslations('common')

  if (compact)
    return (
      <div
        className={cn(
          'mx-4 flex items-center gap-3 rounded-2xl bg-destructive/10 px-4 py-2 text-sm text-destructive',
          className
        )}
        role="alert"
      >
        <CloudAlert className="size-5 shrink-0" />
        <span className="flex-1">{t('errorTitle')}</span>
        <Button onClick={onRetry} size="sm" variant="ghost">
          {t('retry')}
        </Button>
      </div>
    )

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 px-8 py-14 text-center',
        className
      )}
      role="alert"
    >
      <div className="flex size-16 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
        <CloudAlert className="size-8" />
      </div>
      <p className="text-[15px] font-medium">{t('errorTitle')}</p>
      {message && (
        <p className="text-[13px] text-muted-foreground">{message}</p>
      )}
      <Button onClick={onRetry} variant="outline">
        <RotateCw />
        {t('retry')}
      </Button>
    </div>
  )
}
