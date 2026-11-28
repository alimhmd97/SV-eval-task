'use client'

import { useState } from 'react'

import { useMutation } from '@tanstack/react-query'
import { RotateCcw } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { resetDemoMutationOptions } from '@/query/demo'

import { cn } from '@/utils'

import { ConfirmSheet } from '@/components/sheets/confirm-sheet'

/**
 * Demo shortcut: wipe the data and reload into onboarding (which asks demo
 * data or from scratch). Plan and API key are kept. Only in demo mode.
 */
export function RestartAppButton({ className }: { className?: string }) {
  const t = useTranslations('settings.restart')
  const [confirm, setConfirm] = useState(false)
  const reset = useMutation({
    ...resetDemoMutationOptions,
    meta: { ...resetDemoMutationOptions.meta, toastOnSuccess: false }
  })

  if (process.env.NEXT_PUBLIC_DEMO_MODE !== 'true') return null

  return (
    <>
      <button
        className={cn(
          'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start text-[15px] font-medium text-muted-foreground transition hover:bg-muted active:bg-muted',
          className
        )}
        disabled={reset.isPending}
        onClick={() => setConfirm(true)}
        type="button"
      >
        <RotateCcw className="size-5 shrink-0" />
        {t('button')}
      </button>
      <ConfirmSheet
        confirmLabel={t('confirm')}
        description={t('description')}
        onConfirm={() =>
          reset.mutate(
            { data: 'demo' },
            // Full reload: every screen, cache and store starts clean
            { onSuccess: () => window.location.replace('/onboarding') }
          )
        }
        onOpenChange={setConfirm}
        open={confirm}
        title={t('title')}
        tone="danger"
      />
    </>
  )
}
