import { mutationOptions } from '@tanstack/react-query'

import { fetcher } from '@/lib/fetcher'

import { ENDPOINTS } from '@/query-client/endpoints'

import type { ParseSmsInput, ParseSmsResult } from './sms-types'
import type { AxiosError } from 'axios'

export const parseSmsMutationOptions = mutationOptions<
  API<ParseSmsResult>,
  AxiosError<API>,
  ParseSmsInput
>({
  meta: {
    invalidatesQuery: [
      ['transactions'],
      ['budgets'],
      ['insights'],
      ['me'],
      ['bills']
    ],
    toastOnSuccess: false // the sheet shows the result inline
  },
  mutationFn: (body) => fetcher(ENDPOINTS.SMS.PARSE, { body, method: 'POST' })
})
