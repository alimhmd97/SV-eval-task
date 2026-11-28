'use client'

import { useSyncExternalStore } from 'react'

/** Same breakpoint as Tailwind `lg:` — the web layout starts here. */
export const DESKTOP_QUERY = '(min-width: 1024px)'

const subscribe = (callback: () => void) => {
  const mql = window.matchMedia(DESKTOP_QUERY)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

/** True on wide screens (sidebar layout). Server and first paint: false. */
export const useIsDesktop = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false
  )
