'use client'

import { useRef, useState } from 'react'

import { animate, motion, useMotionValue } from 'framer-motion'
import { useLocale } from 'next-intl'

import { haptic } from '@/hooks/use-haptic'

import { cn } from '@/utils'

type SwipeAction = {
  icon?: React.ReactNode
  label: string
  onAction: () => void
  tone: 'danger' | 'neutral'
}

const ACTION_WIDTH = 76
const LONG_PRESS_MS = 500

/**
 * Card with swipe actions revealed on the end side, plus long-press. Actions
 * must also be reachable without swiping (detail sheet) for accessibility.
 */
export function SwipeRow({
  children,
  endActions,
  onLongPress
}: React.PropsWithChildren<{
  endActions: SwipeAction[]
  onLongPress?: () => void
}>) {
  const rtl = useLocale() === 'ar'
  const x = useMotionValue(0)
  const [open, setOpen] = useState(false)
  const suppressClick = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const start = useRef<{ x: number; y: number }>(null)
  const width = endActions.length * ACTION_WIDTH
  // End side is right in LTR, left in RTL → open offset flips
  const openX = rtl ? width : -width

  const settle = (next: boolean) => {
    setOpen(next)
    animate(x, next ? openX : 0, {
      damping: 32,
      stiffness: 400,
      type: 'spring'
    })
  }

  const cancelPress = () => clearTimeout(timer.current)

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div className="absolute inset-y-0 end-0 flex" style={{ width }}>
        {endActions.map((action) => (
          <button
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-1 text-[13px] font-medium text-white',
              action.tone === 'danger'
                ? 'bg-destructive'
                : 'bg-muted-foreground'
            )}
            key={action.label}
            onClick={() => {
              settle(false)
              action.onAction()
            }}
            tabIndex={open ? 0 : -1}
            type="button"
          >
            {action.icon}
            {action.label}
          </button>
        ))}
      </div>
      <motion.div
        className="relative touch-pan-y"
        drag="x"
        dragConstraints={
          rtl ? { left: 0, right: width } : { left: -width, right: 0 }
        }
        dragDirectionLock
        dragElastic={0.08}
        onClickCapture={(e) => {
          if (suppressClick.current || open) {
            e.preventDefault()
            e.stopPropagation()
            suppressClick.current = false
            if (open) settle(false)
          }
        }}
        onDragEnd={(_, info) => {
          const offset = rtl ? info.offset.x : -info.offset.x
          const velocity = rtl ? info.velocity.x : -info.velocity.x
          settle(offset > width / 2 || velocity > 400)
        }}
        onDragStart={() => {
          cancelPress()
          suppressClick.current = true
        }}
        onPointerCancel={cancelPress}
        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY }
          if (!onLongPress) return
          timer.current = setTimeout(() => {
            suppressClick.current = true
            haptic()
            onLongPress()
          }, LONG_PRESS_MS)
        }}
        onPointerMove={(e) => {
          const s = start.current
          if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 8)
            cancelPress()
        }}
        onPointerUp={() => {
          cancelPress()
          // A plain tap after a drag must still work next time
          setTimeout(() => (suppressClick.current = false), 0)
        }}
        style={{ x }}
      >
        {children}
      </motion.div>
    </div>
  )
}
