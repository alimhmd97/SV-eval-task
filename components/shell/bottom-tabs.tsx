'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { useTranslations } from 'next-intl'

import { useMode } from '@/hooks/use-mode'

import { useUiStore } from '@/stores/ui-store'

import { cn } from '@/utils'

import { isNavActive, NAV_ITEMS } from './nav-items'

/** Mobile navigation (< lg). On wide screens the SideNav replaces it. */
export function BottomTabs() {
  const t = useTranslations('tabs')
  const pathname = usePathname()
  const { isDetailed } = useMode()
  const scrollToTop = useUiStore((s) => s.scrollToTop)

  return (
    <nav
      aria-label={t('label')}
      className="relative z-30 shrink-0 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
    >
      <ul className="flex h-16 items-stretch">
        {NAV_ITEMS.filter(
          (item) => !item.sidebarOnly && (isDetailed || !item.detailedOnly)
        ).map(({ href, icon: Icon, key }) => {
          const active = isNavActive(pathname, href)
          return (
            <li className="flex-1" key={key}>
              <Link
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-full min-h-12 flex-col items-center justify-center gap-1 text-[11px] font-medium transition active:scale-95',
                  active ? 'text-primary' : 'text-muted-foreground'
                )}
                href={href}
                onClick={() => {
                  if (pathname === href) scrollToTop()
                }}
              >
                <Icon
                  className={cn('size-6', active && 'fill-primary/15')}
                  strokeWidth={active ? 2.4 : 1.9}
                />
                {t(key)}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
