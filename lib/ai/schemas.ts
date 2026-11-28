import { z } from 'zod'

import {
  BUCKETS,
  CATEGORIES,
  CHANNELS,
  DIRECTIONS,
  LOCALES,
  TAG_ACTIONS,
  TAG_COSTS,
  TAG_NEEDS
} from '@/types/enums'

/**
 * The AI contract (docs/business/ai-and-plans.md). Shared by the AI proxy
 * (validates model output) and the browser (validates proxy responses).
 * Nothing here touches a key.
 */

/** "Food delivery" / "food-delivery" → "food_delivery" before the enum check. */
const key = <T extends readonly [string, ...string[]]>(values: T) =>
  z.preprocess(
    (v) =>
      typeof v === 'string'
        ? v
            .trim()
            .toLowerCase()
            .replace(/[\s-]+/g, '_')
        : v,
    z.enum(values)
  )

export const aiTagSchema = z.discriminatedUnion('is_transaction', [
  z.object({ is_transaction: z.literal(false) }),
  z.object({
    action_tag: key(TAG_ACTIONS),
    amount_egp: z.number().positive().max(10_000_000),
    bucket: key(BUCKETS),
    category: key(CATEGORIES),
    channel: key(CHANNELS),
    cost_tag: key(TAG_COSTS),
    direction: key(DIRECTIONS),
    is_recurring: z.boolean().default(false),
    is_transaction: z.literal(true),
    merchant: z.string().trim().min(1).max(60),
    need_tag: key(TAG_NEEDS),
    reason: z
      .string()
      .trim()
      .transform((s) => s.slice(0, 60))
  })
])
export type AiTag = z.infer<typeof aiTagSchema>

export const AI_TAG_BATCH = 10

export const taggerContextSchema = z.object({
  categoryAvg30d: z.record(z.string(), z.number()),
  knownBills: z.array(z.string()),
  merchantCountThisWeek: z.record(z.string(), z.number())
})

export const tagRequestSchema = z.object({
  context: taggerContextSchema,
  locale: z.enum(LOCALES),
  messages: z.array(z.string().min(1).max(1000)).min(1).max(AI_TAG_BATCH)
})
export type TagRequest = z.infer<typeof tagRequestSchema>

/** Model output for a batch: one result per message, same order. */
export const tagResponseSchema = z.object({
  results: z.array(z.unknown())
})

/** Facts the advisor tasks get: numbers only, no SMS text or names. */
export const adviceContextSchema = z.record(z.string(), z.unknown())

export const tipRequestSchema = z.object({
  context: adviceContextSchema,
  locale: z.enum(LOCALES)
})
export const tipSchema = z.object({ tip: z.string().trim().min(1).max(240) })

export const summaryRequestSchema = tipRequestSchema
export const summarySchema = z.object({
  headline: z.string().trim().min(1).max(140),
  points: z.array(z.string().trim().min(1).max(160)).max(3)
})

export const chatRequestSchema = z.object({
  context: adviceContextSchema,
  locale: z.enum(LOCALES),
  messages: z
    .array(
      z.object({
        content: z.string().min(1).max(2000),
        role: z.enum(['assistant', 'user'])
      })
    )
    .min(1)
    .max(20)
})

export const AI_TASKS = ['tag', 'tip', 'summary', 'chat'] as const
export type AiTask = (typeof AI_TASKS)[number]

/** Proxy error codes the browser maps to a fallback. */
export type AiErrorCode =
  'bad_request' | 'invalid_output' | 'no_key' | 'no_model' | 'upstream'
