import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'
import type { Me } from '@/query/me'

import type { SubscribeInput } from './billing-types'
import type { AxiosError } from 'axios'

const PAYMENT_DELAY_MS = 1300 // + fetcher latency ≈ 1.5 s "processing"

/** POC fake payment: card format checked, nothing stored or charged. */
export const subscribeMutationOptions = mutationOptions<
  API<Me>,
  AxiosError<API>,
  SubscribeInput
>({
  meta: {
    invalidatesQuery: [['me'], ['advisor']],
    toastOnError: false, // the sheet shows the declined state
    toastOnSuccess: false // the sheet shows the success state
  },
  mutationFn: async (body) => {
    await new Promise((resolve) => setTimeout(resolve, PAYMENT_DELAY_MS))
    return fetcher(ENDPOINTS.BILLING.SUBSCRIBE, { body, method: 'POST' })
  }
})

export const cancelSubscriptionMutationOptions = mutationOptions<
  API<Me>,
  AxiosError<API>,
  void
>({
  meta: {
    invalidatesQuery: [['me'], ['advisor']],
    successMessageKey: 'toasts.subscriptionCancelled'
  },
  mutationFn: () => fetcher(ENDPOINTS.BILLING.CANCEL, { method: 'POST' })
})
