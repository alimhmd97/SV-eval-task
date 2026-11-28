import type { Metadata } from 'next'

import { getTranslations } from 'next-intl/server'

import { SimulatorScreen } from './_notifications-simulator/screens/simulator-screen'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notifications.simulator')
  return { title: t('title') }
}

export default function NotificationsSimulatorPage() {
  return <SimulatorScreen />
}
