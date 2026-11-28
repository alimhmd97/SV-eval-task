import type { AxiosError } from 'axios'

declare module '@tanstack/react-query' {
  interface Register {
    defaultError: AxiosError<API>
    mutationMeta: {
      errorMessage?: string
      /** next-intl key, translated in the MutationCache (bilingual toasts) */
      errorMessageKey?: string
      invalidatesQuery?: QueryKey[]
      successMessage?: string
      /** next-intl key, translated in the MutationCache (bilingual toasts) */
      successMessageKey?: string
      toastOnError?: boolean
      toastOnSuccess?: boolean
    }
    queryKey: QueryKey
  }
}

export type QueryKey = [
  (
    | 'advisor'
    | 'billing'
    | 'bills'
    | 'budgets'
    | 'goals'
    | 'insights'
    | 'me'
    | 'notifications'
    | 'transactions'
    | (string & {})
  ),
  ...ReadonlyArray<unknown>
]
