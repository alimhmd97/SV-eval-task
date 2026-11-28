import 'server-only'

export type ChatMessage = {
  content: string
  role: 'assistant' | 'system' | 'user'
}

export type Usage = {
  completion_tokens?: number
  cost?: number
  prompt_tokens?: number
  total_tokens?: number
}

export class OpenRouterError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
  }
}

const baseUrl = () =>
  process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'

type Options = {
  json?: boolean
  key: string
  messages: ChatMessage[]
  model: string
  signal?: AbortSignal
}

const request = (
  { json, key, messages, model, signal }: Options,
  stream: boolean
) =>
  fetch(`${baseUrl()}/chat/completions`, {
    body: JSON.stringify({
      messages,
      model,
      ...(json ? { response_format: { type: 'json_object' } } : {}),
      stream,
      temperature: json ? 0.1 : 0.6,
      usage: { include: true }
    }),
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'X-Title': 'Flous AI'
    },
    method: 'POST',
    signal
  })

/** Token usage per call, dev only, so the ~$0.10/user/month target can be checked. */
export function logUsage(task: string, model: string, usage?: Usage) {
  if (process.env.NODE_ENV === 'production' || !usage) return
  console.info(
    `[ai] ${task} · ${model} · prompt ${usage.prompt_tokens ?? '?'} + completion ${usage.completion_tokens ?? '?'} = ${usage.total_tokens ?? '?'} tokens${usage.cost === undefined ? '' : ` · $${usage.cost}`}`
  )
}

/** One non-streaming completion → the message text + usage. */
export async function complete(options: Options) {
  const res = await request(options, false)
  if (!res.ok) throw new OpenRouterError(`OpenRouter ${res.status}`, res.status)
  const body = (await res.json()) as {
    choices?: { message?: { content?: string } }[]
    usage?: Usage
  }
  return {
    content: body.choices?.[0]?.message?.content ?? '',
    usage: body.usage
  }
}

/**
 * Streaming completion → a stream of plain text deltas (OpenRouter's SSE is
 * parsed here so the browser only reads text).
 */
export async function completeStream(
  options: Options,
  onUsage: (usage?: Usage) => void
) {
  const res = await request(options, true)
  if (!res.ok || !res.body)
    throw new OpenRouterError(`OpenRouter ${res.status}`, res.status)

  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  const reader = res.body.getReader()
  let buffer = ''
  let usage: Usage | undefined

  return new ReadableStream<Uint8Array>({
    async cancel() {
      await reader.cancel()
    },
    async pull(controller) {
      const { done, value } = await reader.read()
      if (done) {
        onUsage(usage)
        controller.close()
        return
      }
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        const data = line.trim()
        if (!data.startsWith('data:')) continue // ": OPENROUTER PROCESSING" etc.
        const payload = data.slice(5).trim()
        if (payload === '[DONE]') continue
        try {
          const chunk = JSON.parse(payload) as {
            choices?: { delta?: { content?: string } }[]
            usage?: Usage
          }
          if (chunk.usage) usage = chunk.usage
          const text = chunk.choices?.[0]?.delta?.content
          if (text) controller.enqueue(encoder.encode(text))
        } catch {
          // partial or non-JSON line: skip
        }
      }
    }
  })
}
