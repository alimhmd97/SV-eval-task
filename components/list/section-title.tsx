import Link from 'next/link'

import { ChevronRight } from 'lucide-react'

export function SectionTitle({
  children,
  href,
  linkLabel
}: React.PropsWithChildren<{ href?: string; linkLabel?: string }>) {
  return (
    <div className="flex min-h-11 items-center justify-between pt-2">
      <h2 className="text-[17px] font-semibold">{children}</h2>
      {href && (
        <Link
          aria-label={linkLabel}
          className="-me-2 flex size-11 items-center justify-center rounded-full text-primary active:bg-muted"
          href={href}
        >
          <ChevronRight className="size-5 rtl:rotate-180" />
        </Link>
      )}
    </div>
  )
}
