import { formOptions } from '@tanstack/react-form-nextjs'
import { z } from 'zod'

/** Same rule as the mock API (`PUT /me/api-key`), checked on the client too. */
export const apiKeyFormSchema = (t: (key: 'format') => string) =>
  z.object({
    apiKey: z
      .string()
      .trim()
      .regex(/^sk-or-[\w-]{16,200}$/, { message: t('format') })
  })

export type ApiKeyFormValues = z.infer<ReturnType<typeof apiKeyFormSchema>>

export const apiKeyFormOptions = formOptions({
  defaultValues: { apiKey: '' } as ApiKeyFormValues
})
