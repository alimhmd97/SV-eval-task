'use client'

import { useLayoutEffect, useRef } from 'react'

/**
 * Next keeps visited routes mounted but hidden (React <Activity>). Transient
 * UI like sheets must close when the route is hidden, so coming back to a tab
 * never shows a stale open sheet.
 */
export function useCloseOnHide(close: () => void) {
  const ref = useRef(close)
  useLayoutEffect(() => {
    ref.current = close
  })
  useLayoutEffect(() => () => ref.current(), [])
}
