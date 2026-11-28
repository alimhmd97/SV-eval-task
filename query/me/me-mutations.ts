import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { Me, UpdateMeInput } from './me-types'
import type { AxiosError } from 'axios'

type Context = { previous?: API<Me> }

export const updateMeMutationOptions = mutationOptions<
  API<Me>,
  AxiosError<API>,
  UpdateMeInput,
  Context
>({
  meta: {
    invalidatesQuery: [
      ['me'],
      ['budgets'],
      ['insights'],
      ['transactions'],
      ['advisor'],
      ['notifications']
    ],
    successMessageKey: 'toasts.settingsSaved'
  },
  mutationFn: (body) => fetcher(ENDPOINTS.ME.UPDATE, { body, method: 'PATCH' }),
  // Optimistic: the mode toggle must feel instant
  onError: (_error, _body, ctx, { client }) => {
    if (ctx?.previous) client.setQueryData(['me'], ctx.previous)
  },
  onMutate: async (body, { client }) => {
    await client.cancelQueries({ exact: true, queryKey: ['me'] })
    const previous = client.getQueryData<API<Me>>(['me'])
    if (previous?.data)
      client.setQueryData<API<Me>>(['me'], {
        ...previous,
        data: { ...previous.data, ...body }
      })
    return { previous }
  }
})

/** Free ↔ BYOK (the subscription goes through billing). */
export const updatePlanMutationOptions = mutationOptions<
  API<Me>,
  AxiosError<API>,
  { plan: 'byok' | 'free' }
>({
  meta: {
    invalidatesQuery: [['me'], ['advisor']],
    successMessageKey: 'toasts.planChanged'
  },
  mutationFn: (body) => fetcher(ENDPOINTS.ME.PLAN, { body, method: 'PATCH' })
})

export const saveApiKeyMutationOptions = mutationOptions<
  API<Me>,
  AxiosError<API>,
  { apiKey: string }
>({
  meta: {
    invalidatesQuery: [['me'], ['advisor']],
    successMessageKey: 'toasts.apiKeySaved'
  },
  mutationFn: (body) => fetcher(ENDPOINTS.ME.API_KEY, { body, method: 'PUT' })
})

export const removeApiKeyMutationOptions = mutationOptions<
  API<Me>,
  AxiosError<API>,
  void
>({
  meta: {
    invalidatesQuery: [['me'], ['advisor']],
    successMessageKey: 'toasts.apiKeyRemoved'
  },
  mutationFn: () => fetcher(ENDPOINTS.ME.API_KEY, { method: 'DELETE' })
})
