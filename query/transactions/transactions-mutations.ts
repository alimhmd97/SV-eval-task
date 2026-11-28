import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { UpdateTransactionInput } from './transactions-types'
import type { AxiosError } from 'axios'

export const updateTransactionMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  UpdateTransactionInput
>({
  meta: {
    // transactions change budgets, insights and the home bars
    invalidatesQuery: [['transactions'], ['budgets'], ['insights'], ['me']],
    successMessageKey: 'toasts.saved'
  },
  mutationFn: ({ id, ...body }) =>
    fetcher(ENDPOINTS.TRANSACTIONS.UPDATE(id), { body, method: 'PATCH' })
})

export const deleteTransactionMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  string
>({
  meta: {
    invalidatesQuery: [['transactions'], ['budgets'], ['insights'], ['me']],
    successMessageKey: 'toasts.deleted'
  },
  mutationFn: (id) =>
    fetcher(ENDPOINTS.TRANSACTIONS.DELETE(id), { method: 'DELETE' })
})
