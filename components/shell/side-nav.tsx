'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { BellRing, Plus } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { useMode } from '@/hooks/use-mode'

import { useUiStore } from '@/stores/ui-store'

import { cn } from '@/utils'

import { AppLogo } from './app-logo'
import { isNavActive, NAV_ITEMS } from './nav-items'
import { RestartAppButton } from './restart-app-button'

const SIMULATOR = '/more/notifications-simulator'

/** Desktop navigation (≥ lg): a normal web sidebar on the start side. */
export function SideNav() {
  const t = useTranslations('tabs')
  const tc = useTranslations('common')
  const tm = useTranslations('more')
  const pathname = usePathname()
  const { isDetailed } = useMode()
  const scrollToTop = useUiStore((s) => s.scrollToTop)
  const setAddSmsOpen = useUiStore((s) => s.setAddSmsOpen)

  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-6 border-e bg-muted/40 px-3 py-5 lg:flex">
      <Link className="flex items-center gap-2.5 px-3" href="/home">
        <AppLogo className="size-8" />
        <span className="text-lg font-semibold">{tc('appName')}</span>
      </Link>

      <button
        className="mx-1 flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-medium text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98]"
        onClick={() => setAddSmsOpen(true)}
        type="button"
      >
        <Plus className="size-5" />
        {t('addSms')}
      </button>

      <nav aria-label={t('label')}>
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.filter((item) => isDetailed || !item.detailedOnly).map(
            ({ href, icon: Icon, key }) => {
              const active = isNavActive(pathname, href)
              return (
                <li key={key}>
                  <Link
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition',
                      active
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                    href={href}
                    onClick={() => {
                      if (pathname === href) scrollToTop()
                    }}
                  >
                    <Icon className="size-5" strokeWidth={active ? 2.4 : 1.9} />
                    {t(key)}
                  </Link>
                </li>
              )
            }
          )}
        </ul>
      </nav>
      {/* Demo tools (NEXT_PUBLIC_DEMO_MODE): the simulator + restart */}
      {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
        <div className="mt-auto flex flex-col gap-1 border-t pt-3">
          <Link
            className={cn(
              'flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition hover:bg-muted',
              isNavActive(pathname, SIMULATOR)
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground'
            )}
            href={SIMULATOR}
          >
            <BellRing className="size-5 shrink-0" />
            {tm('notificationsSimulator')}
          </Link>
          <RestartAppButton />
        </div>
      )}
    </aside>
  )
}
