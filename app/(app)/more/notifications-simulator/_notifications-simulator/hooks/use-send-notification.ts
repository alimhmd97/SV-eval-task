'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { useMutation } from '@tanstack/react-query'

import type { NotificationType } from '@/lib/notifications/catalog'

import { createNotificationMutationOptions } from '@/query/notifications'

import { useBannerStore } from '@/stores/banner-store'

const GAP_MS = 2000

/**
 * Send one notification (built from current data → inbox → banner), or play
 * the whole month story in order with 2 s gaps.
 */
export function useSendNotification() {
  const create = useMutation(createNotificationMutationOptions)
  const push = useBannerStore((s) => s.push)
  const [playing, setPlaying] = useState<null | {
    index: number
    total: number
  }>(null)
  const stopRef = useRef(false)

  const send = useCallback(
    async (type: NotificationType) => {
      const res = await create.mutateAsync(type)
      if (res.data) push(res.data)
    },
    [create, push]
  )

  const playAll = useCallback(
    async (types: NotificationType[]) => {
      stopRef.current = false
      for (let i = 0; i < types.length; i++) {
        if (stopRef.current) break
        setPlaying({ index: i, total: types.length })
        try {
          await send(types[i])
        } catch {
          break // the MutationCache already toasted
        }
        await new Promise((resolve) => setTimeout(resolve, GAP_MS))
      }
      setPlaying(null)
    },
    [send]
  )

  const stop = useCallback(() => {
    stopRef.current = true
    setPlaying(null)
  }, [])

  // Leaving the screen stops the story
  useEffect(() => () => void (stopRef.current = true), [])

  return { pending: create.isPending, playAll, playing, send, stop }
}
