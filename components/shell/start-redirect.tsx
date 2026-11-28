'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { useLocale } from 'next-intl'

import { isOnboarded } from '@/lib/mock-api/store'

/** "/" → onboarding on first run, Home afterwards (demo data is local). */
export function StartRedirect() {
  const router = useRouter()
  const locale = useLocale()

  useEffect(() => {
    router.replace(isOnboarded(locale) ? '/home' : '/onboarding')
  }, [locale, router])

  return null
}
