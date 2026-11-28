import type { Metadata } from 'next'

import { getTranslations } from 'next-intl/server'

import { MoreScreen } from './_more/screens/more-screen'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('more')
  return { title: t('title') }
}

export default function MorePage() {
  return <MoreScreen />
}
