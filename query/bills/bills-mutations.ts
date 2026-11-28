import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { Bill, BillInput, UpdateBillInput } from './bills-types'
import type { AxiosError } from 'axios'

// ['me'] covers the Home summary (upcoming bills) and its alerts
const invalidatesQuery: [['bills'], ['me']] = [['bills'], ['me']]

export const createBillMutationOptions = mutationOptions<
  API<Bill>,
  AxiosError<API>,
  BillInput
>({
  meta: { invalidatesQuery, successMessageKey: 'toasts.billSaved' },
  mutationFn: (body) =>
    fetcher(ENDPOINTS.BILLS.CREATE, { body, method: 'POST' })
})

export const updateBillMutationOptions = mutationOptions<
  API<Bill>,
  AxiosError<API>,
  UpdateBillInput
>({
  meta: { invalidatesQuery, successMessageKey: 'toasts.billSaved' },
  mutationFn: ({ id, ...body }) =>
    fetcher(ENDPOINTS.BILLS.UPDATE(id), { body, method: 'PATCH' })
})

export const deleteBillMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  string
>({
  meta: { invalidatesQuery, successMessageKey: 'toasts.deleted' },
  mutationFn: (id) => fetcher(ENDPOINTS.BILLS.DELETE(id), { method: 'DELETE' })
})

/** Suggestion → tracked bill. */
export const acceptBillMutationOptions = mutationOptions<
  API<Bill>,
  AxiosError<API>,
  string
>({
  meta: { invalidatesQuery, successMessageKey: 'toasts.billAdded' },
  mutationFn: (id) => fetcher(ENDPOINTS.BILLS.ACCEPT(id), { method: 'POST' })
})

/** "Not a bill": never suggested again. */
export const dismissBillMutationOptions = mutationOptions<
  API<Bill>,
  AxiosError<API>,
  string
>({
  meta: { invalidatesQuery, successMessageKey: 'toasts.billDismissed' },
  mutationFn: (id) => fetcher(ENDPOINTS.BILLS.DISMISS(id), { method: 'POST' })
})
