import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { UpdateBudgetInput } from './budgets-types'
import type { AxiosError } from 'axios'

export const updateBudgetMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  UpdateBudgetInput
>({
  meta: {
    invalidatesQuery: [['budgets'], ['me']],
    successMessageKey: 'toasts.budgetSaved'
  },
  mutationFn: ({ id, ...body }) =>
    fetcher(ENDPOINTS.BUDGETS.UPDATE(id), { body, method: 'PATCH' })
})
