'use client'

import { useCallback } from 'react'

import { useMutation } from '@tanstack/react-query'

import type { NotificationType } from '@/lib/notifications/catalog'

import { createNotificationMutationOptions } from '@/query/notifications'

import { useBannerStore } from '@/stores/banner-store'

/**
 * Send one notification: built from current data (the catalog example when
 * there's none) → inbox → banner.
 */
export function useSendNotification() {
  const create = useMutation(createNotificationMutationOptions)
  const push = useBannerStore((s) => s.push)

  const send = useCallback(
    async (type: NotificationType) => {
      const res = await create.mutateAsync(type)
      if (res.data) push(res.data)
    },
    [create, push]
  )

  return { pending: create.isPending, send }
}
