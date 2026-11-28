import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages } from 'next-intl/server'

import { LocaleProviders } from './locale-providers'

/**
 * Reads the locale (cookie / Accept-Language), so it renders at request time
 * inside the root <Suspense>. Everything below it is translated.
 */
export async function IntlProvider({ children }: React.PropsWithChildren) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()])

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={messages}
      timeZone="Africa/Cairo"
    >
      <LocaleProviders>{children}</LocaleProviders>
    </NextIntlClientProvider>
  )
}
