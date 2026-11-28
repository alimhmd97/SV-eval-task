'use client'

import { useEffect, useRef, useState } from 'react'

import { RefreshCw } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { haptic } from '@/hooks/use-haptic'

import { cn } from '@/utils'

const TRIGGER = 70
const MAX = 110

/** Pull down at the top of the screen to refetch. Touch only. */
export function PullToRefresh({
  children,
  onRefresh
}: React.PropsWithChildren<{ onRefresh: () => Promise<unknown> }>) {
  const t = useTranslations('common')
  const ref = useRef<HTMLDivElement>(null)
  const onRefreshRef = useRef(onRefresh)
  const [pull, setPull] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    onRefreshRef.current = onRefresh
  })

  useEffect(() => {
    const container = ref.current?.closest<HTMLElement>(
      '[data-scroll-container]'
    )
    if (!container) return
    let startY: null | number = null
    let current = 0
    let busy = false

    const onStart = (e: TouchEvent) => {
      if (container.scrollTop <= 0 && !busy) startY = e.touches[0].clientY
    }
    const onMove = (e: TouchEvent) => {
      if (startY === null) return
      const dy = e.touches[0].clientY - startY
      if (dy <= 0 || container.scrollTop > 0) {
        current = 0
        setPull(0)
        return
      }
      e.preventDefault()
      setDragging(true)
      current = Math.min(MAX, dy * 0.5)
      setPull(current)
    }
    const onEnd = async () => {
      if (startY === null) return
      startY = null
      setDragging(false)
      if (current >= TRIGGER) {
        busy = true
        haptic()
        setRefreshing(true)
        setPull(52)
        try {
          await onRefreshRef.current()
        } finally {
          busy = false
          setRefreshing(false)
          setPull(0)
        }
      } else setPull(0)
      current = 0
    }

    container.addEventListener('touchstart', onStart, { passive: true })
    container.addEventListener('touchmove', onMove, { passive: false })
    container.addEventListener('touchend', onEnd)
    container.addEventListener('touchcancel', onEnd)
    return () => {
      container.removeEventListener('touchstart', onStart)
      container.removeEventListener('touchmove', onMove)
      container.removeEventListener('touchend', onEnd)
      container.removeEventListener('touchcancel', onEnd)
    }
  }, [])

  const label = refreshing
    ? t('refreshing')
    : pull >= TRIGGER
      ? t('releaseToRefresh')
      : t('pullToRefresh')

  return (
    <div ref={ref}>
      <div
        aria-live="polite"
        className={cn(
          'flex items-end justify-center gap-2 overflow-hidden text-[13px] text-muted-foreground',
          !dragging && 'transition-[height] duration-200'
        )}
        style={{ height: pull }}
      >
        {pull > 0 && (
          <span className="flex items-center gap-2 pb-3">
            <RefreshCw
              className={cn('size-4', refreshing && 'animate-spin')}
              style={{
                transform: refreshing ? undefined : `rotate(${pull * 3}deg)`
              }}
            />
            {label}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}
