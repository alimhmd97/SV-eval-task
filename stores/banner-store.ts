import { create } from 'zustand'

import type { NotificationItem } from '@/query/notifications'

type BannerState = {
  current: NotificationItem | null
  dismiss: () => void
  push: (...items: NotificationItem[]) => void
  queue: NotificationItem[]
}

/** In-app "push" banners: a queue, shown one at a time. */
export const useBannerStore = create<BannerState>((set) => ({
  current: null,
  dismiss: () =>
    set((s) => ({ current: s.queue[0] ?? null, queue: s.queue.slice(1) })),
  push: (...items) =>
    set((s) => {
      const queue = [...s.queue, ...items]
      return s.current
        ? { queue }
        : { current: queue[0] ?? null, queue: queue.slice(1) }
    }),
  queue: []
}))
