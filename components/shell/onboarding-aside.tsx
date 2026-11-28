'use client'

import { BellRing, MessageSquareText, Sparkles, Target } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { AppLogo } from './app-logo'

const FEATURES = [
  { icon: MessageSquareText, key: 'sms' },
  { icon: BellRing, key: 'budget' },
  { icon: Target, key: 'goals' },
  { icon: Sparkles, key: 'advisor' }
] as const

/** Desktop only (≥ lg): brand panel on the start side of onboarding. */
export function OnboardingAside() {
  const t = useTranslations('onboarding.aside')
  const tc = useTranslations('common')

  return (
    <aside className="relative isolate hidden w-[42%] max-w-xl shrink-0 flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex">
      <span
        aria-hidden
        className="absolute -end-32 -top-32 -z-10 size-96 rounded-full bg-primary-foreground/10"
      />
      <span
        aria-hidden
        className="absolute -start-24 -bottom-40 -z-10 size-[28rem] rounded-full bg-primary-foreground/5"
      />

      <div className="flex items-center gap-3">
        <span className="rounded-[11px] bg-primary-foreground/15 p-1">
          <AppLogo className="size-9" />
        </span>
        <span className="text-xl font-semibold">{tc('appName')}</span>
      </div>

      <div className="flex flex-col gap-10">
        <p className="max-w-md text-4xl leading-tight font-semibold text-balance">
          {t('tagline')}
        </p>
        <ul className="flex flex-col gap-5">
          {FEATURES.map(({ icon: Icon, key }) => (
            <li className="flex items-center gap-4" key={key}>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-foreground/15">
                <Icon className="size-5" />
              </span>
              <span className="text-base opacity-90">
                {t(`features.${key}`)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <span aria-hidden />
    </aside>
  )
}
