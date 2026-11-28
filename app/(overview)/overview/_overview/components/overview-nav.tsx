'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/utils'

type Item = { href: string; title: string }

/**
 * Doc links: a chip row under the header on mobile, a sidebar list on desktop
 * (≥ lg). Same items, switched with `lg:` classes.
 */
export function OverviewNav({
  items,
  label
}: {
  items: Item[]
  label: string
}) {
  const pathname = usePathname()

  return (
    <nav aria-label={label}>
      <ul className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-3 lg:flex-col lg:gap-1 lg:overflow-visible lg:p-0">
        {items.map(({ href, title }) => {
          const active = pathname === href
          return (
            <li className="shrink-0" key={href}>
              <Link
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-11 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition active:scale-[0.98]',
                  'lg:rounded-xl lg:border-0 lg:px-3 lg:whitespace-normal',
                  active
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground lg:bg-transparent'
                )}
                href={href}
              >
                {title}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
