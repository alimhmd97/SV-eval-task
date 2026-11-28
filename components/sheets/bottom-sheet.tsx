'use client'

import { X } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { useIsDesktop } from '@/hooks/use-is-desktop'

import { cn } from '@/utils'

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle
} from '@/components/ui/drawer'

type Props = {
  className?: string
  description?: React.ReactNode
  onOpenChange: (open: boolean) => void
  open: boolean
  title: React.ReactNode
}

/**
 * The app's only "dialog". Mobile: a vaul bottom sheet with a drag handle
 * (cancel = drag down / tap backdrop). Desktop (≥ lg): the same content in a
 * side panel on the end side with a close button. Content scrolls inside.
 */
export function BottomSheet({
  children,
  className,
  description,
  onOpenChange,
  open,
  title
}: React.PropsWithChildren<Props>) {
  const t = useTranslations('common')
  const desktop = useIsDesktop()
  const rtl = useLocale() === 'ar'
  // End side: right in LTR, left in RTL
  const side = desktop ? (rtl ? 'left' : 'right') : 'bottom'

  return (
    <Drawer direction={side} onOpenChange={onOpenChange} open={open}>
      <DrawerContent side={side}>
        <DrawerHeader className={cn(desktop && 'flex-row items-start gap-3')}>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <DrawerTitle>{title}</DrawerTitle>
            {description ? (
              <DrawerDescription>{description}</DrawerDescription>
            ) : (
              <DrawerDescription className="sr-only">{title}</DrawerDescription>
            )}
          </div>
          {desktop && (
            <DrawerClose
              aria-label={t('close')}
              className="-me-2 flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <X className="size-5" />
            </DrawerClose>
          )}
        </DrawerHeader>
        <div
          className={cn(
            'min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(16px+env(safe-area-inset-bottom))]',
            className
          )}
        >
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
