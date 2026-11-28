import { cache } from 'react'

import {
  isServer,
  MutationCache,
  QueryClient,
  type QueryKey
} from '@tanstack/react-query'
import { toast } from 'sonner'

import { translateToast } from './toast-translator'

const firstFieldError = (errors?: Record<string, string[]>) =>
  errors ? Object.values(errors)[0]?.[0] : undefined

function makeQueryClient() {
  const queryClient: QueryClient = new QueryClient({
    defaultOptions: {
      queries: {
        gcTime: 5 * 60_000,
        refetchOnReconnect: true,
        refetchOnWindowFocus: false,
        staleTime: 60_000
      }
    },
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) => {
        const meta = mutation.meta
        if (meta?.toastOnError === false) return
        const message =
          meta?.errorMessage ||
          (meta?.errorMessageKey && translateToast(meta.errorMessageKey)) ||
          firstFieldError(error.response?.data?.errors) ||
          error.response?.data?.message ||
          translateToast('toasts.error')
        toast.error(message)
      },
      onSettled: (_data, _error, _vars, _ctx, mutation) => {
        const keys = mutation.meta?.invalidatesQuery
        if (!keys?.length) return
        if (keys.some((key) => key[0] === 'all'))
          return queryClient.invalidateQueries()
        return Promise.all(
          keys.map((queryKey) =>
            queryClient.invalidateQueries({
              exact: false,
              queryKey: queryKey as QueryKey
            })
          )
        )
      },
      onSuccess: (data, _vars, _ctx, mutation) => {
        const meta = mutation.meta
        if (meta?.toastOnSuccess === false) return
        const message =
          meta?.successMessage ||
          (meta?.successMessageKey && translateToast(meta.successMessageKey)) ||
          (data as API | undefined)?.message
        if (message) toast.success(message)
      }
    })
  })
  return queryClient
}

let browserQueryClient: QueryClient | undefined

// One client per request on the server, a singleton in the browser
const getServerQueryClient = cache(makeQueryClient)

export function getQueryClient() {
  if (isServer) return getServerQueryClient()
  return (browserQueryClient ??= makeQueryClient())
}
