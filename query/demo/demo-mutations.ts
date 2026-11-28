import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { AxiosError } from 'axios'

/** POC only: restore data/seed.json (Settings → Reset demo data). */
export const resetDemoMutationOptions = mutationOptions<
  API,
  AxiosError<API>,
  void
>({
  meta: { invalidatesQuery: [['all']], successMessageKey: 'toasts.demoReset' },
  mutationFn: () => fetcher(ENDPOINTS.DEMO.RESET, { method: 'POST' })
})
