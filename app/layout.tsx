import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans_Arabic } from 'next/font/google'
import { Suspense } from 'react'

import { LOCALE_BOOT_SCRIPT } from '@/lib/i18n/config'
import { IntlProvider } from '@/lib/providers/intl-provider'
import { RootProviders } from '@/lib/providers/providers-root'

import { SplashScreen } from '@/components/shell/splash-screen'

import './globals.css'

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  variable: '--font-arabic',
  weight: ['400', '500', '600', '700']
})

export const metadata: Metadata = {
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Flous AI' },
  applicationName: 'Flous AI',
  description:
    'Turn your bank and wallet SMS into budgets, alerts and savings.',
  title: { default: 'Flous AI', template: '%s · Flous AI' }
}

export const viewport: Viewport = {
  initialScale: 1,
  themeColor: [
    { color: '#f8f9fb', media: '(prefers-color-scheme: light)' },
    { color: '#15171c', media: '(prefers-color-scheme: dark)' }
  ],
  viewportFit: 'cover',
  width: 'device-width'
}

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html
      className={arabic.variable}
      dir="ltr"
      lang="en"
      suppressHydrationWarning
    >
      <head>
        {/* lang/dir before first paint; the server shell stays static */}
        <script dangerouslySetInnerHTML={{ __html: LOCALE_BOOT_SCRIPT }} />
      </head>
      <body>
        <RootProviders>
          <Suspense fallback={<SplashScreen />}>
            <IntlProvider>{children}</IntlProvider>
          </Suspense>
        </RootProviders>
      </body>
    </html>
  )
}
