'use client'

import Link from 'next/link'

import { ChevronRight, MessagesSquare } from 'lucide-react'
import { useTranslations } from 'next-intl'

export function AdvisorCta() {
  const t = useTranslations('home')

  return (
    <Link
      className="flex min-h-14 items-center gap-3 rounded-2xl border bg-card p-4 transition active:scale-[0.98] active:bg-muted"
      href="/advisor"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <MessagesSquare className="size-5" />
      </span>
      <span className="flex flex-1 flex-col">
        <span className="text-[15px] font-semibold">{t('advisorCta')}</span>
        <span className="text-[13px] text-muted-foreground">
          {t('advisorHint')}
        </span>
      </span>
      <ChevronRight className="size-5 text-muted-foreground rtl:rotate-180" />
    </Link>
  )
}
