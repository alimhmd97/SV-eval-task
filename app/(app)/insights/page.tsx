import type { Metadata } from 'next'

import { getTranslations } from 'next-intl/server'

import { InsightsScreen } from './_insights/screens/insights-screen'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('insights')
  return { title: t('title') }
}

export default function InsightsPage() {
  return <InsightsScreen />
}
