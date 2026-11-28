'use client'

import Link from 'next/link'

import { ArrowLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/utils'

export type AppBarProps = {
  actions?: React.ReactNode
  /** Back target; shows a back arrow instead of the large title style. */
  backHref?: string
  title: React.ReactNode
  /** Desktop: use a wider column (data tables). Mobile is unchanged. */
  wide?: boolean
}

export function AppBar({
  actions,
  backHref,
  scrolled,
  title,
  wide
}: AppBarProps & { scrolled?: boolean }) {
  const t = useTranslations('common')

  return (
    <header
      className={cn(
        'sticky top-0 z-20 pt-[env(safe-area-inset-top)] transition-colors',
        scrolled
          ? 'border-b bg-background/80 backdrop-blur-lg'
          : 'border-b border-transparent bg-background'
      )}
    >
      <div
        className={cn(
          'mx-auto flex h-14 w-full max-w-3xl items-center gap-1 px-2 lg:h-16 lg:px-4',
          wide && 'lg:max-w-6xl'
        )}
      >
        {backHref ? (
          <Link
            aria-label={t('back')}
            className="flex size-11 items-center justify-center rounded-full transition active:bg-muted"
            href={backHref}
          >
            <ArrowLeft className="size-6 rtl:rotate-180" />
          </Link>
        ) : (
          <span className="w-2" />
        )}
        <h1
          className={cn(
            'min-w-0 flex-1 truncate font-semibold',
            backHref ? 'text-[17px]' : 'text-[22px]'
          )}
        >
          {title}
        </h1>
        {actions && <div className="flex items-center gap-1">{actions}</div>}
      </div>
    </header>
  )
}
