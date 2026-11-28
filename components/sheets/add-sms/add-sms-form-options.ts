import { formOptions } from '@tanstack/react-form-nextjs'
import { z } from 'zod'

export type AddSmsMode = 'import' | 'paste'

export const addSmsFormSchema = (t: (key: 'required' | 'tooLong') => string) =>
  z.object({
    mode: z.enum(['paste', 'import']),
    text: z
      .string()
      .trim()
      .min(1, { message: t('required') })
      .max(20_000, { message: t('tooLong') })
  })

export type AddSmsFormValues = z.infer<ReturnType<typeof addSmsFormSchema>>

export const ADD_SMS_DEFAULTS: AddSmsFormValues = { mode: 'paste', text: '' }

export const addSmsFormOptions = () =>
  formOptions({ defaultValues: ADD_SMS_DEFAULTS })

/** Paste = one SMS. Import = one SMS per block, separated by empty lines. */
export const splitMessages = ({ mode, text }: AddSmsFormValues) =>
  (mode === 'paste' ? [text] : text.split(/\n\s*\n/))
    .map((body) => body.trim())
    .filter(Boolean)
    .map((body) => ({ body }))

const fileSchema = z
  .array(
    z.object({
      body: z.string().min(1),
      receivedAt: z.string().optional(),
      sender: z.string().optional()
    })
  )
  .min(1)
  .max(200)

/** JSON file → messages. Accepts `[...]` or `{ "messages": [...] }`. */
export function parseSmsFile(text: string) {
  try {
    const json: unknown = JSON.parse(text)
    const list =
      json && typeof json === 'object' && 'messages' in json
        ? json.messages
        : json
    const parsed = fileSchema.safeParse(list)
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}
