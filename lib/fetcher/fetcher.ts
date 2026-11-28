import {
  AxiosError,
  AxiosHeaders,
  type AxiosRequestConfig,
  type AxiosResponse,
  type Method
} from 'axios'

import { mockRequest, mockStream } from '@/lib/mock-api/router'

type FetcherOptions = Pick<AxiosRequestConfig, 'params'> & {
  body?: unknown
  method?: Method
}

const LATENCY_MS = 180 // so skeletons and spinners are visible in the demo

const currentLocale = () =>
  document.documentElement.lang === 'ar' ? ('ar' as const) : ('en' as const)

// Round-trip through JSON like a real request/response (no shared references)
const roundTrip = <T>(value: T): T =>
  value === undefined ? value : (JSON.parse(JSON.stringify(value)) as T)

/** Same error shape a real API call would throw (response.data = API). */
function toAxiosError(res: API) {
  const config = { headers: new AxiosHeaders() }
  const response: AxiosResponse<API> = {
    config,
    data: res,
    headers: {},
    status: res.statusCode,
    statusText: res.message ?? ''
  }
  return new AxiosError(
    res.message,
    String(res.statusCode),
    config,
    null,
    response
  )
}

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
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
  const res = roundTrip(
    await mockRequest({
      body: roundTrip(body),
      locale: currentLocale(),
      method: method.toUpperCase(),
      params,
      path
    })
  ) as API<T>
  if (!res.success) throw toAxiosError(res as API)
  return res
}

/**
 * Streaming request (advisor chat): text deltas arrive through `onDelta`,
 * the final `API<T>` resolves at the end. A real backend = read the
 * response body stream here instead.
 */
export async function streamFetcher<T>(
  path: string,
  {
    body,
    onDelta,
    signal
  }: { body: unknown; onDelta: (text: string) => void; signal?: AbortSignal }
): Promise<API<T>> {
  const res = roundTrip(
    await mockStream({
      body: roundTrip(body),
      locale: currentLocale(),
      method: 'POST',
      onDelta,
      path,
      signal
    })
  ) as API<T>
  if (!res.success) throw toAxiosError(res as API)
  return res
}
