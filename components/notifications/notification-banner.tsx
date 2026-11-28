'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useTranslations } from 'next-intl'

import type { NotificationItem } from '@/query/notifications'

import { useBannerStore } from '@/stores/banner-store'

import { AppLogo } from '@/components/shell/app-logo'

import { useNotificationText } from './use-notification-text'
import { useOpenNotification } from './use-open-notification'

const SHOW_MS = 5000

const noopSubscribe = () => () => {}

function BannerBody({ n }: { n: NotificationItem }) {
  const t = useTranslations('notifications.banner')
  const tc = useTranslations('common')
  const { body, title } = useNotificationText(n)
  return (
    <>
      <AppLogo className="size-9 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-[12px] font-medium text-muted-foreground">
            {tc('appName')}
          </p>
          <span className="shrink-0 text-[12px] text-muted-foreground">
            {t('now')}
          </span>
        </div>
        <p className="truncate text-[15px] font-semibold">{title}</p>
        <p className="line-clamp-2 text-[13px] text-muted-foreground">{body}</p>
      </div>
    </>
  )
}

/**
 * Phone-style banner that slides down from the top: auto-dismisses after
 * 5 s, swipe up to dismiss, tap to open the related screen. Simulated push.
 */
export function NotificationBanner() {
  const current = useBannerStore((s) => s.current)
  const dismiss = useBannerStore((s) => s.dismiss)
  const open = useOpenNotification()
  const reduceMotion = useReducedMotion()
  // Portal to <body> so it sits above sheets / side panels (AppFrame is `isolate`)
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )

  useEffect(() => {
    if (!current) return
    const timer = setTimeout(dismiss, SHOW_MS)
    return () => clearTimeout(timer)
  }, [current, dismiss])

  if (!mounted) return null

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center px-3 pt-[calc(8px+env(safe-area-inset-top))] lg:justify-end lg:px-6 lg:pt-6">
      <AnimatePresence mode="wait">
        {current && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-auto w-full max-w-md touch-none"
            drag="y"
            dragConstraints={{ bottom: 0, top: 0 }}
            dragElastic={{ bottom: 0.1, top: 0.8 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -80 }}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -80 }}
            key={current.id}
            onDragEnd={(_e, info) => {
              if (info.offset.y < -30 || info.velocity.y < -300) dismiss()
            }}
            role="status"
            transition={{ damping: 28, stiffness: 320, type: 'spring' }}
          >
            <button
              className="flex w-full items-start gap-3 rounded-3xl border bg-background/90 p-3.5 text-start shadow-xl shadow-black/15 backdrop-blur-xl transition active:scale-[0.98]"
              onClick={() => {
                open(current)
                dismiss()
              }}
              type="button"
            >
              <BannerBody n={current} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  )
}
