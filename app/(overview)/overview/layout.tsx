import Link from 'next/link'

import { ArrowUpRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { getOverviewDocs } from '@/lib/overview/docs'

import { AppLogo } from '@/components/shell/app-logo'

import { OverviewNav } from './_overview/components/overview-nav'

/**
 * Public read-only docs for reviewers (docs/overview/*.md), outside the app
 * shell: no onboarding, no local data.
 */
export default async function OverviewLayout({
  children
}: React.PropsWithChildren) {
  const [t, docs] = await Promise.all([
    getTranslations('overview'),
    getOverviewDocs()
  ])
  const items = [
    { href: '/overview', title: t('intro') },
    ...docs.map((doc) => ({ href: `/overview/${doc.slug}`, title: doc.title }))
  ]

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-20 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 lg:h-16 lg:px-8">
          <Link className="flex min-w-0 items-center gap-2.5" href="/overview">
            <AppLogo className="size-8 shrink-0" />
            <span className="truncate font-semibold">{t('title')}</span>
          </Link>
          <Link
            className="ms-auto flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98]"
            href="/"
          >
            {t('openApp')}
            <ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </Link>
        </div>
        <div className="lg:hidden">
          <OverviewNav items={items} label={t('docs')} />
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-10 lg:px-8">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-56 shrink-0 flex-col gap-3 py-10 lg:flex">
          <p className="px-3 text-[13px] font-medium text-muted-foreground">
            {t('docs')}
          </p>
          <OverviewNav items={items} label={t('docs')} />
        </aside>
        <main className="min-w-0 flex-1 px-4 pt-6 pb-[calc(48px+env(safe-area-inset-bottom))] lg:px-0 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  )
}
