'use client'

import { useTranslations } from 'next-intl'

import { haptic } from '@/hooks/use-haptic'

import { Button } from '@/components/ui/button'

import { BottomSheet } from './bottom-sheet'

type Props = {
  confirmLabel: string
  description?: React.ReactNode
  onConfirm: () => void
  onOpenChange: (open: boolean) => void
  open: boolean
  title: string
  tone?: 'danger' | 'default'
}

/** Mobile replacement for confirm dialogs: red primary action + Cancel. */
export function ConfirmSheet({
  confirmLabel,
  description,
  onConfirm,
  onOpenChange,
  open,
  title,
  tone = 'default'
}: Props) {
  const t = useTranslations('common')

  return (
    <BottomSheet
      description={description}
      onOpenChange={onOpenChange}
      open={open}
      title={title}
    >
      <div className="flex flex-col gap-2 pt-2">
        <Button
          onClick={() => {
            haptic()
            onConfirm()
            onOpenChange(false)
          }}
          size="lg"
          variant={tone === 'danger' ? 'destructive' : 'default'}
        >
          {confirmLabel}
        </Button>
        <Button onClick={() => onOpenChange(false)} size="lg" variant="ghost">
          {t('cancel')}
        </Button>
      </div>
    </BottomSheet>
  )
}
