'use client'

import { Sparkles } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { AdviceSource } from '@/query/advisor'

import { cn } from '@/utils'

export function ChatBubble({
  children,
  mine,
  source,
  streaming
}: React.PropsWithChildren<{
  mine?: boolean
  source?: AdviceSource | null
  streaming?: boolean
}>) {
  const t = useTranslations('advisor.source')

  return (
    <div
      className={cn('flex flex-col gap-1', mine ? 'items-end' : 'items-start')}
    >
      <p
        className={cn(
          'max-w-[85%] rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-line',
          mine
            ? 'rounded-ee-md bg-primary text-primary-foreground'
            : 'rounded-es-md border bg-card'
        )}
        dir="auto"
      >
        {children}
        {streaming && (
          <span
            aria-hidden
            className="ms-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-current opacity-60"
          />
        )}
      </p>
      {!mine && source && (
        <span className="flex items-center gap-1 px-2 text-[11px] text-muted-foreground">
          {source === 'ai' && <Sparkles className="size-3" />}
          {t(source)}
        </span>
      )}
    </div>
  )
}
