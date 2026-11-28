import type { Metadata } from 'next'

import { getTranslations } from 'next-intl/server'

import { ActivityScreen } from './_activity/screens/activity-screen'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('activity')
  return { title: t('title') }
}

export default function ActivityPage() {
  return <ActivityScreen />
}
