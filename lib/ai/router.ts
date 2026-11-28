import 'server-only'

import {
  type ChatMessage,
  complete,
  completeStream,
  logUsage,
  OpenRouterError
} from './openrouter'
import {
  chatSystemPrompt,
  summarySystemPrompt,
  tagSystemPrompt,
  tipSystemPrompt
} from './prompts'
import {
  type AiErrorCode,
  aiTagSchema,
  type AiTask,
  type chatRequestSchema,
  summarySchema,
  type tagRequestSchema,
  tagResponseSchema,
  type tipRequestSchema,
  tipSchema
} from './schemas'

import type { z } from 'zod'

/** Model names are config (.env), never hard-coded. */
const MODEL_ENV: Record<AiTask, string | undefined> = {
  chat: process.env.AI_MODEL_ADVISOR,
  summary: process.env.AI_MODEL_ADVISOR,
  tag: process.env.AI_MODEL_TAGGER,
  tip: process.env.AI_MODEL_ADVISOR
}

export type TaskResult<T> =
  { code: AiErrorCode; ok: false; status: number } | { data: T; ok: true }

const fail = (code: AiErrorCode, status: number) =>
  ({ code, ok: false, status }) as const

/** Models sometimes wrap JSON in ```json fences or add text around it. */
/** Dev-only failure reason (never the key). Production stays silent. */
const devWarn = (message: string) => {
  if (process.env.NODE_ENV !== 'production') console.warn(`[ai] ${message}`)
}

function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const raw = fenced ? fenced[1] : text
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start < 0 || end <= start) return undefined
  try {
    return JSON.parse(raw.slice(start, end + 1))
  } catch {
    return undefined
  }
}

/**
 * Call the model for a JSON task, validate with Zod, retry once on invalid
 * output. The browser falls back to the regex parser / rules on failure.
 */
async function runJson<T>(
  task: AiTask,
  key: string,
  messages: ChatMessage[],
  validate: (value: unknown) => null | T
): Promise<TaskResult<T>> {
  const model = MODEL_ENV[task]
  if (!model) return fail('no_model', 503)

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { content, usage } = await complete({
        json: true,
        key,
        messages,
        model
      })
      logUsage(task, model, usage)
      const data = validate(extractJson(content))
      if (data !== null) return { data, ok: true }
      devWarn(
        `${task} attempt ${attempt + 1}: invalid output → ${content.slice(0, 400)}`
      )
    } catch (error) {
      const status = error instanceof OpenRouterError ? error.status : 0
      devWarn(
        `${task} attempt ${attempt + 1}: ${status || 'network'} ${(error as Error).message}`
      )
      // Bad key / no credit won't fix itself on retry
      if (status === 401 || status === 402 || status === 403)
        return fail('upstream', status)
    }
  }
  return fail('invalid_output', 502)
}

const parseWith =
  <S extends z.ZodType>(schema: S) =>
  (value: unknown): null | z.infer<S> => {
    const parsed = schema.safeParse(value)
    return parsed.success ? parsed.data : null
  }

export function runTag(key: string, input: z.infer<typeof tagRequestSchema>) {
  return runJson(
    'tag',
    key,
    [
      { content: tagSystemPrompt(input.locale), role: 'system' },
      {
        content: JSON.stringify({
          context: input.context,
          sms: input.messages
        }),
        role: 'user'
      }
    ],
    (value) => {
      const parsed = tagResponseSchema.safeParse(value)
      if (
        !parsed.success ||
        parsed.data.results.length !== input.messages.length
      )
        return null
      // Per-message validation: one bad item falls back alone, not the batch
      return parsed.data.results.map((r) => {
        const item = aiTagSchema.safeParse(r)
        return item.success ? item.data : null
      })
    }
  )
}

export const runTip = (key: string, input: z.infer<typeof tipRequestSchema>) =>
  runJson(
    'tip',
    key,
    [
      { content: tipSystemPrompt(input.locale), role: 'system' },
      { content: JSON.stringify(input.context), role: 'user' }
    ],
    parseWith(tipSchema)
  )

export const runSummary = (
  key: string,
  input: z.infer<typeof tipRequestSchema>
) =>
  runJson(
    'summary',
    key,
    [
      { content: summarySystemPrompt(input.locale), role: 'system' },
      { content: JSON.stringify(input.context), role: 'user' }
    ],
    parseWith(summarySchema)
  )

/** Advisor chat: streams plain text deltas. */
export async function runChat(
  key: string,
  input: z.infer<typeof chatRequestSchema>,
  signal?: AbortSignal
): Promise<TaskResult<ReadableStream<Uint8Array>>> {
  const model = MODEL_ENV.chat
  if (!model) return fail('no_model', 503)
  try {
    const stream = await completeStream(
      {
        key,
        messages: [
          {
            content: chatSystemPrompt(input.locale, input.context),
            role: 'system'
          },
          ...input.messages
        ],
        model,
        signal
      },
      (usage) => logUsage('chat', model, usage)
    )
    return { data: stream, ok: true }
  } catch (error) {
    return fail(
      'upstream',
      error instanceof OpenRouterError ? error.status : 502
    )
  }
}
