import type { AnyFormApi } from '@tanstack/react-form-nextjs'
import type { AxiosError } from 'axios'

/**
 * Runs a mutation and maps API `errors` (keyed by field) back onto the form.
 * The MutationCache already toasts the error, so this only marks fields.
 */
export const apiFormValidation = async (
  mutationFn: () => Promise<unknown>,
  formApi: AnyFormApi,
  /** API field name → form field name (e.g. targetPiastres → targetEgp) */
  fieldMap: Record<string, string> = {}
) => {
  formApi.setErrorMap({ onSubmit: undefined })
  try {
    await mutationFn()
    return true
  } catch (error) {
    const errors = (error as AxiosError<API>)?.response?.data?.errors
    if (errors) {
      const fields = Object.fromEntries(
        Object.entries(errors).map(([k, v]) => [fieldMap[k] ?? k, v.join(', ')])
      )
      formApi.setErrorMap({ onSubmit: { fields } })
    }
    return false
  }
}
