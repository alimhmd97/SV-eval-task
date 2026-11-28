'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { BellRing, FlaskConical } from 'lucide-react'
import { useTranslations } from 'next-intl'

const SIMULATOR = '/more/notifications-simulator'
const HIDDEN_ON = [SIMULATOR, '/advisor']

/** Dev shortcut to the simulator, only when NEXT_PUBLIC_DEMO_MODE=true. */
export function DemoFab() {
  const t = useTranslations('notifications.simulator')
  const pathname = usePathname()
  if (
    process.env.NEXT_PUBLIC_DEMO_MODE !== 'true' ||
    HIDDEN_ON.some((p) => pathname.startsWith(p))
  )
    return null

  return (
    <Link
      aria-label={t('title')}
      className="fixed start-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 flex size-11 items-center justify-center rounded-full border bg-background/90 shadow-lg shadow-black/10 backdrop-blur transition active:scale-95 lg:start-auto lg:end-6 lg:bottom-28"
      href={SIMULATOR}
      title={t('title')}
    >
      <BellRing className="size-5" />
      <FlaskConical className="absolute -end-0.5 -bottom-0.5 size-4 rounded-full bg-background p-0.5 text-primary" />
    </Link>
  )
}
