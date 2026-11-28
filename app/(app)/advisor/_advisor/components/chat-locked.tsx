'use client'

import Link from 'next/link'

import { useMutation } from '@tanstack/react-query'
import { Lock } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { ChatLock } from '@/query/advisor'
import { updateMeMutationOptions } from '@/query/me'

import { Button } from '@/components/ui/button'

/** Free plan → plans; Simple mode → one tap to Detailed. */
export function ChatLocked({ lock }: { lock: Exclude<ChatLock, null> }) {
  const t = useTranslations('advisor.locked')
  const updateMe = useMutation({
    ...updateMeMutationOptions,
    meta: { ...updateMeMutationOptions.meta, toastOnSuccess: false }
  })

  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border bg-card p-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Lock className="size-6" />
      </span>
      <p className="text-[16px] font-semibold">{t(`${lock}.title`)}</p>
      <p className="text-[14px] text-muted-foreground">{t(`${lock}.desc`)}</p>
      {lock === 'needsPlan' ? (
        <Button asChild className="mt-1">
          <Link href="/more/plans">{t('needsPlan.action')}</Link>
        </Button>
      ) : (
        <Button
          className="mt-1"
          disabled={updateMe.isPending}
          onClick={() => updateMe.mutate({ mode: 'detailed' })}
        >
          {t('needsDetailed.action')}
        </Button>
      )}
    </div>
  )
}
