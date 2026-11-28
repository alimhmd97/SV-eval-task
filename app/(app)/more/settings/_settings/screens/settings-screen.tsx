'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useMutation } from '@tanstack/react-query'
import { MonitorSmartphone, RotateCcw } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { ARABIC_ENABLED, LOCALE_COOKIE } from '@/lib/i18n/config'

import { resetDemoMutationOptions } from '@/query/demo'
import { updateMeMutationOptions } from '@/query/me'

import { useCloseOnHide } from '@/hooks/use-close-on-hide'

import type { Locale } from '@/types/enums'

import { Segmented } from '@/components/form/segmented-control-field'
import { ListGroup, ListRow } from '@/components/list/list-row'
import { ConfirmSheet } from '@/components/sheets/confirm-sheet'
import { Screen } from '@/components/shell/screen'
import { Button } from '@/components/ui/button'

import { ModeToggle } from '@/app/(app)/more/_more/components/mode-toggle'

export function SettingsScreen() {
  const t = useTranslations('settings')
  const tm = useTranslations('more')
  const locale = useLocale()
  const router = useRouter()
  const updateMe = useMutation({
    ...updateMeMutationOptions,
    meta: { ...updateMeMutationOptions.meta, toastOnSuccess: false }
  })
  const reset = useMutation(resetDemoMutationOptions)
  const [confirmReset, setConfirmReset] = useState(false)
  useCloseOnHide(() => setConfirmReset(false))

  const switchLanguage = (next: Locale) => {
    if (next === locale) return
    // Switch now so refetched data (tag reasons) comes back in the new language
    document.documentElement.lang = next
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr'
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    updateMe.mutate({ locale: next })
    // Server components re-render with the new messages; <html dir> follows
    router.refresh()
  }

  return (
    <Screen backHref="/more" title={t('title')} transition="push">
      <div className="flex flex-col gap-6 px-4 pt-2">
        <section className="flex flex-col gap-2">
          <h2 className="px-1 text-[13px] font-medium text-muted-foreground">
            {tm('mode.label')}
          </h2>
          <ModeToggle />
        </section>

        {/* Hidden while the app is English-only (ARABIC_ENABLED) */}
        {ARABIC_ENABLED && (
          <section className="flex flex-col gap-2">
            <h2 className="px-1 text-[13px] font-medium text-muted-foreground">
              {tm('language.label')}
            </h2>
            <Segmented<Locale>
              label={tm('language.label')}
              onChange={switchLanguage}
              options={[
                { label: 'English', value: 'en' },
                { label: 'العربية', value: 'ar' }
              ]}
              value={locale}
            />
          </section>
        )}

        <ListGroup>
          <ListRow icon={<MonitorSmartphone />} label={t('theme')} />
        </ListGroup>

        <Button
          onClick={() => setConfirmReset(true)}
          size="lg"
          variant="outline"
        >
          <RotateCcw />
          {t('reset.button')}
        </Button>
      </div>

      <ConfirmSheet
        confirmLabel={t('reset.confirm')}
        description={t('reset.description')}
        onConfirm={() =>
          reset.mutate(
            { data: 'demo' },
            {
              onSuccess: () => router.replace('/onboarding')
            }
          )
        }
        onOpenChange={setConfirmReset}
        open={confirmReset}
        title={t('reset.title')}
        tone="danger"
      />
    </Screen>
  )
}
