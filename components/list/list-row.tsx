import Link from 'next/link'

import { ChevronRight } from 'lucide-react'

import { cn } from '@/utils'

type Props = {
  badge?: React.ReactNode
  disabled?: boolean
  hint?: React.ReactNode
  href?: string
  icon: React.ReactNode
  label: React.ReactNode
}

/** Settings-style row: icon, label, optional value/badge, chevron. */
export function ListRow({ badge, disabled, hint, href, icon, label }: Props) {
  const body = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted [&_svg]:size-5">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-medium">{label}</span>
        {hint && (
          <span className="truncate text-[13px] text-muted-foreground">
            {hint}
          </span>
        )}
      </span>
      {badge}
      {href && !disabled && (
        <ChevronRight className="size-5 shrink-0 text-muted-foreground rtl:rotate-180" />
      )}
    </>
  )
  const className = 'flex min-h-14 items-center gap-3 px-4 py-2'

  return href && !disabled ? (
    <Link className={cn(className, 'transition active:bg-muted')} href={href}>
      {body}
    </Link>
  ) : (
    <div
      aria-disabled={disabled || undefined}
      className={cn(className, disabled && 'opacity-60')}
    >
      {body}
    </div>
  )
}

export function ListGroup({
  children,
  title
}: React.PropsWithChildren<{ title?: string }>) {
  return (
    <section>
      {title && (
        <h2 className="px-1 pb-2 text-[13px] font-medium text-muted-foreground">
          {title}
        </h2>
      )}
      <div className="divide-y overflow-hidden rounded-2xl border bg-card">
        {children}
      </div>
    </section>
  )
}
