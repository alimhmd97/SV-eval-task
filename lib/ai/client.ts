import { z } from 'zod'

import type { Plan } from '@/types/enums'

import { getApiKey } from './key-store'
import {
  type AiErrorCode,
  type AiTag,
  aiTagSchema,
  summarySchema,
  type TagRequest,
  tipSchema
} from './schemas'

/**
 * Browser → AI proxy (app/api/ai/[task]). Called by the mock API only, the
 * way a real backend would call its AI service. Every failure resolves to
 * `{ ok: false }` so callers fall back to the regex parser / rules.
 */
export type AiResult<T> =
  { data: T; ok: true } | { code: AiErrorCode; ok: false }

const headers = (plan: Plan): Record<string, string> => {
  const key = plan === 'byok' ? getApiKey() : null
  return {
    'Content-Type': 'application/json',
    ...(key ? { 'x-openrouter-key': key } : {})
  }
}

async function post(
  task: string,
  plan: Plan,
  body: unknown,
  signal?: AbortSignal
) {
  return fetch(`/api/ai/${task}`, {
    body: JSON.stringify(body),
    headers: headers(plan),
    method: 'POST',
    signal
  })
}

const codeOf = async (res: Response): Promise<AiErrorCode> => {
  const body = (await res.json().catch(() => null)) as {
    code?: AiErrorCode
  } | null
  return body?.code ?? 'upstream'
}

async function json<S extends z.ZodType>(
  task: string,
  plan: Plan,
  body: unknown,
  schema: S
): Promise<AiResult<z.infer<S>>> {
  try {
    const res = await post(task, plan, body)
    if (!res.ok) return { code: await codeOf(res), ok: false }
    const payload = (await res.json()) as { data?: unknown }
    const parsed = schema.safeParse(payload?.data)
    return parsed.success
      ? { data: parsed.data as z.infer<S>, ok: true }
      : { code: 'invalid_output', ok: false }
  } catch {
    return { code: 'upstream', ok: false }
  }
}

/** One result per message; `undefined` = no valid AI tag → regex fallback. */
export async function aiTag(
  plan: Plan,
  input: TagRequest
): Promise<AiResult<(AiTag | undefined)[]>> {
  const res = await json('tag', plan, input, z.array(z.unknown()))
  if (!res.ok) return res
  return {
    data: res.data.map((item) => {
      const parsed = aiTagSchema.safeParse(item)
      return parsed.success ? parsed.data : undefined
    }),
    ok: true
  }
}

export const aiTip = (plan: Plan, body: unknown) =>
  json('tip', plan, body, tipSchema)

export const aiSummary = (plan: Plan, body: unknown) =>
  json('summary', plan, body, summarySchema)

/** Streams the advisor's answer; resolves with the full text. */
export async function aiChat(
  plan: Plan,
  body: unknown,
  onDelta: (text: string) => void,
  signal?: AbortSignal
): Promise<AiResult<string>> {
  try {
    const res = await post('chat', plan, body, signal)
    if (!res.ok || !res.body) return { code: await codeOf(res), ok: false }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let text = ''
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      const delta = decoder.decode(value, { stream: true })
      text += delta
      onDelta(delta)
    }
    return text.trim()
      ? { data: text, ok: true }
      : { code: 'invalid_output', ok: false }
  } catch {
    return { code: 'upstream', ok: false }
  }
}
