import type { Metadata } from 'next'

import { getTranslations } from 'next-intl/server'

import { InboxScreen } from './_notifications/screens/inbox-screen'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notifications.inbox')
  return { title: t('title') }
}

export default function NotificationsPage() {
  return <InboxScreen />
}
