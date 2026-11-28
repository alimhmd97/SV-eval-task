import { mutationOptions } from '@tanstack/react-query'

import { fetcher, streamFetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { ChatReply } from './advisor-types'
import type { AxiosError } from 'axios'

export type AskAdvisorInput = {
  message: string
  onDelta: (text: string) => void
  signal?: AbortSignal
}

/** One question → streamed answer (deltas via `onDelta`). */
export const askAdvisorMutationOptions = mutationOptions<
  API<ChatReply>,
  AxiosError<API>,
  AskAdvisorInput
>({
  meta: {
    invalidatesQuery: [['advisor', 'chat'], ['me'], ['notifications']],
    toastOnError: false, // the chat shows the error inline
    toastOnSuccess: false
  },
  mutationFn: ({ message, onDelta, signal }) =>
    streamFetcher(ENDPOINTS.ADVISOR.CHAT, {
      body: { message },
      onDelta,
      signal
    })
})

export const clearChatMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  void
>({
  meta: {
    invalidatesQuery: [['advisor', 'chat']],
    successMessageKey: 'toasts.chatCleared'
  },
  mutationFn: () => fetcher(ENDPOINTS.ADVISOR.CHAT, { method: 'DELETE' })
})
