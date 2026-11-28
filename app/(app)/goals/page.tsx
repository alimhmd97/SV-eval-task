import type { Metadata } from 'next'

import { getTranslations } from 'next-intl/server'

import { GoalsScreen } from './_goals/screens/goals-screen'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('goals')
  return { title: t('title') }
}

export default function GoalsPage() {
  return <GoalsScreen />
}
