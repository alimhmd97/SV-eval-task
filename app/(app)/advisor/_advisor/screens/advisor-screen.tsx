'use client'

import { Bot, SendHorizontal } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/utils'

import { Screen } from '@/components/shell/screen'

function Bubble({
  children,
  mine
}: React.PropsWithChildren<{ mine?: boolean }>) {
  return (
    <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
      <p
        className={cn(
          'max-w-[82%] rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed',
          mine
            ? 'rounded-ee-md bg-primary text-primary-foreground'
            : 'rounded-es-md border bg-card'
        )}
      >
        {children}
      </p>
    </div>
  )
}

/**
 * Full-screen chat UI with a sample exchange. Real answers (streaming, usage
 * cap) arrive in Phase 4, so the composer is disabled.
 */
export function AdvisorScreen() {
  const t = useTranslations('advisor')

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Screen backHref="/home" title={t('title')} transition="push">
        <div className="flex flex-col gap-3 px-4 pt-2">
          <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <Bot className="size-4" />
            {t('title')}
          </div>
          <Bubble>{t('intro')}</Bubble>
          <Bubble mine>{t('sample.question')}</Bubble>
          <Bubble>{t('sample.answer')}</Bubble>
          <p className="mx-auto mt-2 rounded-full bg-muted px-3 py-1.5 text-center text-[12px] text-muted-foreground">
            {t('comingSoon')}
          </p>
        </div>
      </Screen>
      <form
        className="flex shrink-0 items-center gap-2 border-t bg-background/95 px-3 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] backdrop-blur"
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          aria-label={t('placeholder')}
          className="h-12 min-w-0 flex-1 rounded-full bg-muted px-4 text-base outline-none placeholder:text-muted-foreground disabled:opacity-60"
          disabled
          enterKeyHint="send"
          placeholder={t('placeholder')}
        />
        <button
          aria-label={t('send')}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50"
          disabled
          type="submit"
        >
          <SendHorizontal className="size-5 rtl:rotate-180" />
        </button>
      </form>
    </div>
  )
}
