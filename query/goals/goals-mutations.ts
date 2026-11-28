import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { CreateGoalInput, Goal, UpdateGoalInput } from './goals-types'
import type { AxiosError } from 'axios'

export const createGoalMutationOptions = mutationOptions<
  API<Goal>,
  AxiosError<API>,
  CreateGoalInput
>({
  meta: {
    invalidatesQuery: [['goals'], ['me']],
    successMessageKey: 'toasts.goalSaved'
  },
  mutationFn: (body) =>
    fetcher(ENDPOINTS.GOALS.CREATE, { body, method: 'POST' })
})

export const updateGoalMutationOptions = mutationOptions<
  API<Goal>,
  AxiosError<API>,
  UpdateGoalInput
>({
  meta: {
    invalidatesQuery: [['goals'], ['me']],
    successMessageKey: 'toasts.goalSaved'
  },
  mutationFn: ({ id, ...body }) =>
    fetcher(ENDPOINTS.GOALS.UPDATE(id), { body, method: 'PATCH' })
})
