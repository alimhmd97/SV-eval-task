import {
  AxiosError,
  AxiosHeaders,
  type AxiosRequestConfig,
  type AxiosResponse,
  type Method
} from 'axios'

import { mockRequest } from '@/lib/mock-api/router'

type FetcherOptions = Pick<AxiosRequestConfig, 'params'> & {
  body?: unknown
  method?: Method
}

const LATENCY_MS = 180 // so skeletons and spinners are visible in the demo

/**
 * POC: requests are answered by the in-browser mock API (lib/mock-api) over
 * localStorage, not the network. Errors are thrown as AxiosError with the
 * same `response.data` shape a real API would return, so the MutationCache
 * toasts and apiFormValidation work unchanged.
 */
export async function fetcher<T>(
  path: string,
  { body, method = 'GET', params }: FetcherOptions = {}
): Promise<API<T>> {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en'
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))

  // Round-trip through JSON like a real response (no shared references)
  const res = JSON.parse(
    JSON.stringify(
      mockRequest({
        body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)),
        locale,
        method: method.toUpperCase(),
        params,
        path
      })
    )
  ) as API<T>

  if (!res.success) {
    const config = { headers: new AxiosHeaders() }
    const response: AxiosResponse<API> = {
      config,
      data: res as API,
      headers: {},
      status: res.statusCode,
      statusText: res.message ?? ''
    }
    throw new AxiosError(
      res.message,
      String(res.statusCode),
      config,
      null,
      response
    )
  }
  return res
}
