'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { useLocale } from 'next-intl'

import { isOnboarded } from '@/lib/mock-api/store'

import { AddSmsSheet } from '@/components/sheets/add-sms/add-sms-sheet'

import { BottomTabs } from './bottom-tabs'
import { OfflineBanner } from './offline-banner'
import { PhoneFrame } from './phone-frame'

/** Full-screen flows hide the tab bar and show a back arrow instead. */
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
    <PhoneFrame>
      <OfflineBanner />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      {!fullScreen && <BottomTabs />}
      <AddSmsSheet />
    </PhoneFrame>
  )
}
