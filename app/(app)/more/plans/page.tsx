import type { Metadata } from 'next'

import { getTranslations } from 'next-intl/server'

import { PlansScreen } from './_plans/screens/plans-screen'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('plans')
  return { title: t('title') }
}

export default function PlansPage() {
  return <PlansScreen />
}
