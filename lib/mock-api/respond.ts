import type { z } from 'zod'

export const ok = <T>(data: T, statusCode = 200): API<T> => ({
  data,
  statusCode,
  success: true
})

export const fail = (
  statusCode: number,
  message: string,
  errors?: Record<string, string[]>
): API => ({ errors, message, statusCode, success: false })

/** Zod error → `errors` keyed by field name, so forms can mark fields. */
export const fieldErrors = (error: z.ZodError) => {
  const errors: Record<string, string[]> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'root'
    ;(errors[key] ??= []).push(issue.message)
  }
  return errors
}
