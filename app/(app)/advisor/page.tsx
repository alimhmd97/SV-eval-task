import type { Metadata } from 'next'

import { getTranslations } from 'next-intl/server'

import { AdvisorScreen } from './_advisor/screens/advisor-screen'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('advisor')
  return { title: t('title') }
}

export default function AdvisorPage() {
  return <AdvisorScreen />
}
