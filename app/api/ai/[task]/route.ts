import { runChat, runSummary, runTag, runTip } from '@/lib/ai/router'
import {
  type AiErrorCode,
  chatRequestSchema,
  summaryRequestSchema,
  tagRequestSchema,
  tipRequestSchema
} from '@/lib/ai/schemas'

/**
 * The POC's only server piece: an AI proxy that holds the OpenRouter key,
 * calls the model, validates the JSON with Zod and returns it. It stores
 * nothing — all data stays in the browser (docs/business/ai-and-plans.md).
 *
 * Key: the BYOK user's own key (x-openrouter-key header, never logged or
 * stored) or our server key for the subscription plan.
 */
const error = (code: AiErrorCode, status: number) =>
  Response.json({ code, ok: false }, { status })

export async function POST(
  request: Request,
  { params }: { params: Promise<{ task: string }> }
) {
  const { task } = await params
  const key =
    request.headers.get('x-openrouter-key')?.trim() ||
    process.env.OPENROUTER_API_KEY
  if (!key) return error('no_key', 503)

  const body: unknown = await request.json().catch(() => null)

  if (task === 'chat') {
    const input = chatRequestSchema.safeParse(body)
    if (!input.success) return error('bad_request', 400)
    const result = await runChat(key, input.data, request.signal)
    if (!result.ok) return error(result.code, result.status)
    return new Response(result.data, {
      headers: {
        'Cache-Control': 'no-store',
        'Content-Type': 'text/plain; charset=utf-8'
      }
    })
  }

  const run =
    task === 'tag'
      ? (() => {
          const input = tagRequestSchema.safeParse(body)
          return input.success ? runTag(key, input.data) : null
        })()
      : task === 'tip'
        ? (() => {
            const input = tipRequestSchema.safeParse(body)
            return input.success ? runTip(key, input.data) : null
          })()
        : task === 'summary'
          ? (() => {
              const input = summaryRequestSchema.safeParse(body)
              return input.success ? runSummary(key, input.data) : null
            })()
          : undefined

  if (run === undefined) return error('bad_request', 404)
  if (run === null) return error('bad_request', 400)
  const result = await run
  if (!result.ok) return error(result.code, result.status)
  return Response.json({ data: result.data, ok: true })
}
