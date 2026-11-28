'use client'

import { useEffect, useRef, useState } from 'react'

import { motion, useReducedMotion } from 'framer-motion'
import { useLocale } from 'next-intl'

import { useUiStore } from '@/stores/ui-store'

import { cn } from '@/utils'

import { AppBar, type AppBarProps } from './app-bar'

type Props = AppBarProps & {
  className?: string
  /** Floating action button, pinned above the tab bar on the end side. */
  fab?: React.ReactNode
  /** Sticky content under the app bar (filter chips, segmented control). */
  subheader?: React.ReactNode
  /** 'tab': fade between tabs. 'push': slide in from the end side. */
  transition?: 'push' | 'tab'
}

/**
 * One screen = its own scroll container (so every tab keeps its scroll
 * position), a sticky blurred app bar, and a page transition.
 */
export function Screen({
  children,
  className,
  fab,
  subheader,
  transition = 'tab',
  ...appBar
}: React.PropsWithChildren<Props>) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const tick = useUiStore((s) => s.scrollTopTick)
  const reduceMotion = useReducedMotion()
  const rtl = useLocale() === 'ar'

  useEffect(() => {
    if (tick) scrollRef.current?.scrollTo({ behavior: 'smooth', top: 0 })
  }, [tick])

  const initial = reduceMotion
    ? { opacity: 1 }
    : transition === 'push'
      ? { opacity: 0.6, x: rtl ? -48 : 48 }
      : { opacity: 0 }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        data-scroll-container
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}
        ref={scrollRef}
      >
        <AppBar {...appBar} scrolled={scrolled} />
        {subheader && (
          <div
            className={cn(
              'sticky top-[calc(56px+env(safe-area-inset-top))] z-10 bg-background/85 backdrop-blur-lg lg:top-16',
              scrolled && 'border-b'
            )}
          >
            <div
              className={cn(
                'mx-auto w-full max-w-3xl lg:px-2',
                appBar.wide && 'lg:max-w-6xl'
              )}
            >
              {subheader}
            </div>
          </div>
        )}
        <motion.main
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            'mx-auto w-full max-w-3xl pb-6 lg:px-2 lg:pb-24',
            appBar.wide && 'lg:max-w-6xl',
            className
          )}
          initial={initial}
          transition={{
            duration: transition === 'push' ? 0.24 : 0.16,
            ease: 'easeOut'
          }}
        >
          {children}
        </motion.main>
      </div>
      {fab}
    </div>
  )
}
