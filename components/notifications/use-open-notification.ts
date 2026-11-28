'use client'

import { useRouter } from 'next/navigation'

import { useMutation } from '@tanstack/react-query'

import {
  isNotificationType,
  NOTIFICATION_CATALOG
} from '@/lib/notifications/catalog'

import {
  markNotificationReadMutationOptions,
  type NotificationItem
} from '@/query/notifications'

/** Tap a banner / inbox card → mark read and open the related screen. */
export function useOpenNotification() {
  const router = useRouter()
  const markRead = useMutation(markNotificationReadMutationOptions)

  return (n: NotificationItem) => {
    if (!n.readAt) markRead.mutate(n.id)
    if (isNotificationType(n.type))
      router.push(NOTIFICATION_CATALOG[n.type].deepLink)
  }
}
