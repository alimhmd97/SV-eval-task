'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { useLocale } from 'next-intl'

import { isOnboarded } from '@/lib/mock-api/store'

import { DemoFab } from '@/components/notifications/demo-fab'
import { NotificationBanner } from '@/components/notifications/notification-banner'
import { AddSmsSheet } from '@/components/sheets/add-sms/add-sms-sheet'

import { AppFrame } from './app-frame'
import { BottomTabs } from './bottom-tabs'
import { OfflineBanner } from './offline-banner'
import { SideNav } from './side-nav'

/** Full-screen flows hide the tab bar (mobile) and show a back arrow instead. */
const FULL_SCREEN = ['/advisor']

export function AppShell({ children }: React.PropsWithChildren) {
  const pathname = usePathname()
  const router = useRouter()
  const locale = useLocale()

  // First run → onboarding (the demo user lives in localStorage)
  useEffect(() => {
    if (!isOnboarded(locale)) router.replace('/onboarding')
  }, [locale, router])
  const fullScreen = FULL_SCREEN.some((p) => pathname.startsWith(p))

  return (
    <AppFrame>
      <SideNav />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <OfflineBanner />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        {!fullScreen && <BottomTabs />}
      </div>
      <AddSmsSheet />
      <NotificationBanner />
      <DemoFab />
    </AppFrame>
  )
}
