import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { AxiosError } from 'axios'

export type StartData = 'demo' | 'empty'

/**
 * POC only: restart with the demo data (data/seed.json) or an empty account.
 * Used by Settings → Reset data and the first onboarding step.
 */
export const resetDemoMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  { data: StartData }
>({
  meta: { invalidatesQuery: [['all']], successMessageKey: 'toasts.demoReset' },
  mutationFn: (body) => fetcher(ENDPOINTS.DEMO.RESET, { body, method: 'POST' })
})
