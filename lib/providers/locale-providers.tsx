'use client'

import { useLayoutEffect } from 'react'

import { useLocale, useTranslations } from 'next-intl'
import { Direction } from 'radix-ui'

import { dirOf } from '@/lib/i18n/config'

import { setToastTranslator } from '@/query-client/toast-translator'

import { Toaster } from '@/components/ui/sonner'

/**
 * Client side of the locale: <html lang dir> (after a language switch the
 * inline boot script doesn't re-run), Radix direction, toasts.
 */
export function LocaleProviders({ children }: React.PropsWithChildren) {
  const locale = useLocale()
  const dir = dirOf(locale)
  const t = useTranslations()

  useLayoutEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
  }, [locale, dir])

  // Toasts from the MutationCache use `meta.successMessageKey`
  useLayoutEffect(() => {
    setToastTranslator((key) => (t.has(key as never) ? t(key as never) : key))
  }, [t])

  return (
    <Direction.DirectionProvider dir={dir}>
      {children}
      <Toaster dir={dir} position="top-center" />
    </Direction.DirectionProvider>
  )
}
