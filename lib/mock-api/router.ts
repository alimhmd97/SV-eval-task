import { z } from 'zod'

import { aiTag } from '@/lib/ai/client'
import { clearApiKey, setApiKey } from '@/lib/ai/key-store'
import { AI_TAG_BATCH, type AiTag } from '@/lib/ai/schemas'
import { usageMonthKey } from '@/lib/finance/usage'
import { isNotificationType, visibleInMode } from '@/lib/notifications/catalog'

import {
  BUCKETS,
  CATEGORIES,
  CATEGORY_BUCKET,
  LOCALES,
  MODES,
  TAG_ACTIONS
} from '@/types/enums'

import { startOfCairoMonth } from '@/utils/dates'

import { askAdvisor, chatHistory, getSummary, getTip } from './handlers/advisor'
import { isActiveBill, syncDetectedBills } from './handlers/bills'
import {
  categoryAverages,
  sendNotification,
  toNotificationItem,
  triggerAfterIngest,
  unreadCount,
  visibleNotifications
} from './handlers/notifications'
import {
  aiOn,
  homeSummary,
  insights,
  listBills,
  listBillSuggestions,
  listBudgets,
  toBill,
  toGoal,
  toMe,
  toTransaction
} from './handlers/read-models'
import { newId } from './ids'
import { ingestSms } from './ingest'
import { fail, fieldErrors, ok } from './respond'
import { getState, resetState, saveState } from './store'
import { getTranslator, type Translator } from './translator'

import type { DemoState, MockRequest } from './types'

type Ctx = {
  body: unknown
  locale: MockRequest['locale']
  match: RegExpMatchArray
  params: Record<string, unknown>
  state: DemoState
  t: Translator
}
type Route = {
  handler: (ctx: Ctx) => API<unknown> | Promise<API<unknown>>
  method: string
  pattern: RegExp
}

const goalSchema = (t: Translator) =>
  z
    .object({
      name: z
        .string()
        .trim()
        .min(1, { message: t('goals.form.validation.nameRequired') })
        .max(60),
      savedPiastres: z.number().int().min(0).optional(),
      targetDate: z
        .string()
        .min(1, { message: t('goals.form.validation.dateRequired') })
        .refine((v) => Date.parse(v) > Date.now(), {
          message: t('goals.form.validation.dateFuture')
        }),
      targetPiastres: z
        .number()
        .int()
        .positive({ message: t('goals.form.validation.amountRequired') })
    })
    .strict()

const billSchema = (t: Translator) =>
  z
    .object({
      category: z.enum(CATEGORIES),
      dayOfMonth: z
        .number()
        .int()
        .min(1, { message: t('goals.billForm.validation.dayRange') })
        .max(31, { message: t('goals.billForm.validation.dayRange') }),
      merchant: z
        .string()
        .trim()
        .min(1, { message: t('goals.billForm.validation.nameRequired') })
        .max(40),
      usualAmountPiastres: z
        .number()
        .int()
        .positive({ message: t('goals.billForm.validation.amountRequired') })
    })
    .strict()

const rangeFilter = (range: string | undefined, now = new Date()) => {
  if (range === 'this') return { from: startOfCairoMonth(now) }
  if (range === 'last')
    return { from: startOfCairoMonth(now, -1), to: startOfCairoMonth(now) }
  if (range === 'three') return { from: startOfCairoMonth(now, -2) }
  return {}
}

/** Card checks are format only (docs: never call a card network). */
const paymentSchema = (t: Translator) =>
  z.object({
    cardNumber: z
      .string()
      .transform((v) => v.replace(/\s+/g, ''))
      .refine((v) => /^\d{16}$/.test(v), {
        message: t('plans.payment.validation.card')
      }),
    cvc: z
      .string()
      .trim()
      .regex(/^\d{3}$/, { message: t('plans.payment.validation.cvc') }),
    expiry: z
      .string()
      .trim()
      .refine(
        (v) => {
          const m = v.match(/^(\d{2})\s*\/\s*(\d{2})$/)
          if (!m) return false
          const month = Number(m[1])
          const year = 2000 + Number(m[2])
          // Valid through the end of the expiry month
          return (
            month >= 1 && month <= 12 && Date.UTC(year, month, 1) > Date.now()
          )
        },
        { message: t('plans.payment.validation.expiry') }
      ),
    simulateDecline: z.boolean().optional()
  })

export const DECLINED_TEST_CARD = '4000000000000002'

/** Tagger context for the AI: the user's averages, merchant counts, bills. */
function taggerContext(state: DemoState, now: Date) {
  const avg = categoryAverages(state.transactions, now.getTime())
  const weekAgo = now.getTime() - 7 * 86_400_000
  const merchantCountThisWeek: Record<string, number> = {}
  for (const r of state.transactions)
    if (r.direction === 'debit' && Date.parse(r.occurredAt) >= weekAgo)
      merchantCountThisWeek[r.merchant] =
        (merchantCountThisWeek[r.merchant] ?? 0) + 1
  return {
    categoryAvg30d: Object.fromEntries(
      [...avg.entries()].map(([k, v]) => [k, Math.round(v / 100)])
    ),
    knownBills: state.bills.filter(isActiveBill).map((b) => b.merchant),
    merchantCountThisWeek
  }
}

const ROUTES: Route[] = [
  // ── demo ────────────────────────────────────────
  {
    handler: ({ body, state }) => {
      const data = z
        .object({ data: z.enum(['demo', 'empty']).default('demo') })
        .catch({ data: 'demo' })
        .parse(body ?? {}).data
      resetState(state.user.locale, data)
      return ok(undefined)
    },
    method: 'POST',
    pattern: /^\/demo\/reset$/
  },

  // ── me ──────────────────────────────────────────────
  {
    handler: ({ state }) => ok(toMe(state.user)),
    method: 'GET',
    pattern: /^\/me$/
  },
  {
    handler: ({ state }) => ok(homeSummary(state)),
    method: 'GET',
    pattern: /^\/me\/summary$/
  },
  {
    handler: ({ body, state, t }) => {
      const parsed = z
        .object({
          locale: z.enum(LOCALES),
          mode: z.enum(MODES),
          monthlyBudgetPiastres: z.number().int().min(0).max(10_000_000_000),
          name: z.string().trim().min(1).max(40),
          onboarded: z.boolean()
        })
        .partial()
        .strict()
        .safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      state.user = { ...state.user, ...parsed.data }
      return ok(toMe(state.user))
    },
    method: 'PATCH',
    pattern: /^\/me$/
  },
  {
    // Free ↔ BYOK. The subscription goes through /billing (fake payment).
    handler: ({ body, state, t }) => {
      const parsed = z
        .object({ plan: z.enum(['free', 'byok']) })
        .strict()
        .safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      if (parsed.data.plan === 'byok' && !toMe(state.user).hasApiKey)
        return fail(422, t('plans.byok.needsKey'), {
          plan: [t('plans.byok.needsKey')]
        })
      state.user.plan = parsed.data.plan
      state.user.subscription = null
      return ok(toMe(state.user))
    },
    method: 'PATCH',
    pattern: /^\/me\/plan$/
  },
  {
    // A real backend would encrypt the key (AES-256-GCM); the POC keeps it
    // in sessionStorage and stores only the last 4 characters.
    handler: ({ body, state, t }) => {
      const parsed = z
        .object({
          apiKey: z
            .string()
            .trim()
            .regex(/^sk-or-[\w-]{16,200}$/, {
              message: t('plans.byok.validation.format')
            })
        })
        .strict()
        .safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      setApiKey(parsed.data.apiKey)
      state.user.hasApiKey = true
      state.user.apiKeyLast4 = parsed.data.apiKey.slice(-4)
      state.user.plan = 'byok'
      state.user.subscription = null
      return ok(toMe(state.user))
    },
    method: 'PUT',
    pattern: /^\/me\/api-key$/
  },
  {
    handler: ({ state }) => {
      clearApiKey()
      state.user.hasApiKey = false
      state.user.apiKeyLast4 = null
      if (state.user.plan === 'byok') state.user.plan = 'free'
      return ok(toMe(state.user))
    },
    method: 'DELETE',
    pattern: /^\/me\/api-key$/
  },

  // ── billing (fake payment, Phase 5) ────────────────
  {
    handler: ({ body, state, t }) => {
      const parsed = paymentSchema(t).safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      // Card fields are validated, then dropped — nothing is stored
      if (
        parsed.data.simulateDecline ||
        parsed.data.cardNumber === DECLINED_TEST_CARD
      )
        return fail(402, t('plans.payment.declined'))
      const now = new Date()
      const renews = new Date(now)
      renews.setMonth(renews.getMonth() + 1)
      state.user.plan = 'sub'
      state.user.subscription = {
        renewsAt: renews.toISOString(),
        startedAt: now.toISOString()
      }
      return ok(toMe(state.user), 201)
    },
    method: 'POST',
    pattern: /^\/billing\/subscribe$/
  },
  {
    handler: ({ state, t }) => {
      if (state.user.plan !== 'sub') return fail(409, t('plans.sub.notActive'))
      state.user.plan = 'free'
      state.user.subscription = null
      return ok(toMe(state.user))
    },
    method: 'POST',
    pattern: /^\/billing\/cancel$/
  },

  // ── transactions ───────────────────────────────────
  {
    handler: ({ params, state, t }) => {
      const parsed = z
        .object({
          bucket: z.enum(BUCKETS).optional(),
          category: z.enum(CATEGORIES).optional(),
          cursor: z.string().optional(),
          limit: z.coerce.number().min(1).max(50).default(20),
          q: z.string().trim().max(60).optional(),
          range: z.enum(['this', 'last', 'three']).optional(),
          tag: z.enum(TAG_ACTIONS).optional()
        })
        .safeParse(params)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      const { bucket, category, cursor, limit, q, range, tag } = parsed.data
      const search = q?.toLowerCase()
      const { from, to } = rangeFilter(range)

      const rows = state.transactions
        .filter(
          (r) =>
            (!bucket || r.bucket === bucket) &&
            (!category || r.category === category) &&
            (!search || r.merchant.toLowerCase().includes(search)) &&
            (!tag || r.actionTag === tag) &&
            (!from || Date.parse(r.occurredAt) >= from.getTime()) &&
            (!to || Date.parse(r.occurredAt) < to.getTime())
        )
        .sort(
          (a, b) =>
            b.occurredAt.localeCompare(a.occurredAt) || b.id.localeCompare(a.id)
        )
      const start = cursor ? rows.findIndex((r) => r.id === cursor) + 1 : 0
      const page = rows.slice(start, start + limit)

      return ok<CursorPage<unknown>>({
        items: page.map((r) => toTransaction(r, t)),
        nextCursor:
          start + limit < rows.length ? page[page.length - 1].id : null
      })
    },
    method: 'GET',
    pattern: /^\/transactions$/
  },
  {
    handler: ({ match, state, t }) => {
      const row = state.transactions.find((r) => r.id === match[1])
      if (!row) return fail(404, t('errors.notFound'))
      const sms = state.sms.find((s) => s.id === row.smsId)
      return ok({ ...toTransaction(row, t), smsBody: sms?.body ?? null })
    },
    method: 'GET',
    pattern: /^\/transactions\/([^/]+)$/
  },
  {
    handler: ({ body, match, state, t }) => {
      const parsed = z
        .object({
          category: z.enum(CATEGORIES),
          note: z
            .string()
            .trim()
            .max(140, { message: t('activity.edit.validation.noteTooLong') })
            .nullable()
        })
        .partial()
        .strict()
        .safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      const row = state.transactions.find((r) => r.id === match[1])
      if (!row) return fail(404, t('errors.notFound'))
      const { category, note } = parsed.data
      if (category) {
        row.category = category
        if (row.direction === 'debit') row.bucket = CATEGORY_BUCKET[category]
      }
      if (note !== undefined) row.note = note || null
      return ok(undefined)
    },
    method: 'PATCH',
    pattern: /^\/transactions\/([^/]+)$/
  },
  {
    handler: ({ match, state, t }) => {
      const before = state.transactions.length
      state.transactions = state.transactions.filter((r) => r.id !== match[1])
      return before === state.transactions.length
        ? fail(404, t('errors.notFound'))
        : ok(undefined)
    },
    method: 'DELETE',
    pattern: /^\/transactions\/([^/]+)$/
  },

  // ── sms ─────────────────────────────────────────────
  {
    // AI plans: AI tagger first (batches of 10), regex parser + rule tagger
    // for anything the AI couldn't answer. Then bills + real alerts.
    handler: async ({ body, locale, state, t }) => {
      const parsed = z
        .object({
          messages: z
            .array(
              z.object({
                body: z.string().trim().min(1).max(1000),
                receivedAt: z.string().optional(),
                sender: z.string().trim().max(40).optional()
              })
            )
            .min(1, { message: t('sms.validation.required') })
            .max(200, { message: t('sms.validation.tooLong') })
        })
        .safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))

      const now = new Date()
      const messages = parsed.data.messages.map((m) => ({
        ...m,
        receivedAt:
          m.receivedAt && !Number.isNaN(Date.parse(m.receivedAt))
            ? new Date(m.receivedAt)
            : now
      }))

      const aiTags: (AiTag | undefined)[] = []
      let aiFallback = false
      if (aiOn(state.user)) {
        const context = taggerContext(state, now)
        for (let i = 0; i < messages.length; i += AI_TAG_BATCH) {
          const batch = messages.slice(i, i + AI_TAG_BATCH)
          const res = await aiTag(state.user.plan, {
            context,
            locale,
            messages: batch.map((m) => m.body)
          })
          if (!res.ok) {
            aiFallback = true
            break // AI unreachable: the rest go through the rules
          }
          aiTags.push(...res.data)
          if (res.data.some((tag) => !tag)) aiFallback = true
        }
      }

      const before = [...state.transactions]
      const { sms, transactions } = ingestSms(
        messages,
        state.transactions,
        t,
        aiTags
      )
      state.sms.push(...sms)
      state.transactions.push(...transactions)
      const suggested = syncDetectedBills(state)
      const notifications = triggerAfterIngest(
        state,
        before,
        transactions,
        t,
        locale,
        now
      )

      const byAi = transactions.filter((r) => r.taggedBy === 'ai').length
      return ok(
        {
          aiFallback,
          billSuggestions: suggested.map((b) => toBill(b, now)),
          created: transactions.map((r) => toTransaction(r, t)),
          ignored: sms.length - transactions.length,
          notifications: notifications
            .filter((n) => visibleInMode(n.type, state.user.mode))
            .map(toNotificationItem),
          taggedBy:
            byAi === 0 ? 'rules' : byAi === transactions.length ? 'ai' : 'mixed'
        },
        201
      )
    },
    method: 'POST',
    pattern: /^\/sms\/parse$/
  },

  // ── budgets, goals, bills, insights ──────────────────
  {
    handler: ({ state }) => ok(listBudgets(state)),
    method: 'GET',
    pattern: /^\/budgets$/
  },
  {
    handler: ({ body, match, state, t }) => {
      const parsed = z
        .object({
          monthlyLimitPiastres: z
            .number()
            .int()
            .positive({
              message: t('goals.budgetForm.validation.amountRequired')
            })
        })
        .safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      const budget = state.budgets.find((b) => b.id === match[1])
      if (!budget) return fail(404, t('errors.notFound'))
      budget.monthlyLimitPiastres = parsed.data.monthlyLimitPiastres
      return ok(undefined)
    },
    method: 'PATCH',
    pattern: /^\/budgets\/([^/]+)$/
  },
  {
    handler: ({ state }) =>
      ok(
        [...state.goals]
          .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
          .map((g) => toGoal(g))
      ),
    method: 'GET',
    pattern: /^\/goals$/
  },
  {
    handler: ({ body, state, t }) => {
      const parsed = goalSchema(t).safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      const goal = {
        id: newId('goal'),
        name: parsed.data.name,
        savedPiastres: parsed.data.savedPiastres ?? 0,
        targetDate: new Date(parsed.data.targetDate).toISOString(),
        targetPiastres: parsed.data.targetPiastres
      }
      state.goals.push(goal)
      return ok(toGoal(goal), 201)
    },
    method: 'POST',
    pattern: /^\/goals$/
  },
  {
    handler: ({ body, match, state, t }) => {
      const parsed = goalSchema(t).partial().safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      const goal = state.goals.find((g) => g.id === match[1])
      if (!goal) return fail(404, t('errors.notFound'))
      const { targetDate, ...rest } = parsed.data
      Object.assign(
        goal,
        rest,
        targetDate ? { targetDate: new Date(targetDate).toISOString() } : {}
      )
      return ok(toGoal(goal))
    },
    method: 'PATCH',
    pattern: /^\/goals\/([^/]+)$/
  },
  {
    handler: ({ state }) => ok(listBills(state)),
    method: 'GET',
    pattern: /^\/bills$/
  },
  {
    handler: ({ state }) => ok(listBillSuggestions(state)),
    method: 'GET',
    pattern: /^\/bills\/suggestions$/
  },
  {
    handler: ({ body, state, t }) => {
      const parsed = billSchema(t).safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      // Same merchant as a suggestion / dismissed detection → take that row over
      const existing = state.bills.find(
        (b) => b.merchant.toLowerCase() === parsed.data.merchant.toLowerCase()
      )
      const row = existing ?? {
        detected: false,
        id: newId('bill'),
        lastPaidAt: null,
        ...parsed.data
      }
      Object.assign(row, parsed.data, { status: 'active' as const })
      if (!existing) state.bills.push(row)
      syncDetectedBills(state) // past payments → lastPaidAt
      return ok(toBill(row), 201)
    },
    method: 'POST',
    pattern: /^\/bills$/
  },
  {
    handler: ({ body, match, state, t }) => {
      const parsed = billSchema(t).partial().safeParse(body)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      const row = state.bills.find((b) => b.id === match[1])
      if (!row) return fail(404, t('errors.notFound'))
      Object.assign(row, parsed.data)
      syncDetectedBills(state)
      return ok(toBill(row))
    },
    method: 'PATCH',
    pattern: /^\/bills\/([^/]+)$/
  },
  {
    // Detected bills stay as "dismissed" so detection never suggests them again
    handler: ({ match, state, t }) => {
      const index = state.bills.findIndex((b) => b.id === match[1])
      if (index < 0) return fail(404, t('errors.notFound'))
      if (state.bills[index].detected) state.bills[index].status = 'dismissed'
      else state.bills.splice(index, 1)
      return ok(undefined)
    },
    method: 'DELETE',
    pattern: /^\/bills\/([^/]+)$/
  },
  {
    handler: ({ match, state, t }) => {
      const row = state.bills.find((b) => b.id === match[1])
      if (!row) return fail(404, t('errors.notFound'))
      row.status = match[2] === 'accept' ? 'active' : 'dismissed'
      return ok(toBill(row))
    },
    method: 'POST',
    pattern: /^\/bills\/([^/]+)\/(accept|dismiss)$/
  },
  {
    handler: ({ params, state }) =>
      ok(
        insights(
          state,
          z.enum(['this', 'last']).catch('this').parse(params.range)
        )
      ),
    method: 'GET',
    pattern: /^\/insights$/
  },

  // ── notifications ───────────────────────────────────
  {
    handler: ({ state }) => ok({ count: unreadCount(state) }),
    method: 'GET',
    pattern: /^\/notifications\/unread-count$/
  },
  {
    handler: ({ params, state }) => {
      const limit = z.coerce
        .number()
        .min(1)
        .max(50)
        .catch(20)
        .parse(params.limit)
      const cursor =
        typeof params.cursor === 'string' ? params.cursor : undefined
      const rows = visibleNotifications(state)
      const start = cursor ? rows.findIndex((r) => r.id === cursor) + 1 : 0
      const page = rows.slice(start, start + limit)
      return ok<CursorPage<unknown>>({
        items: page.map(toNotificationItem),
        nextCursor:
          start + limit < rows.length ? page[page.length - 1].id : null
      })
    },
    method: 'GET',
    pattern: /^\/notifications$/
  },
  {
    // Notification Simulator: build from current data, save to the inbox
    handler: ({ body, locale, state, t }) => {
      const parsed = z
        .object({ type: z.string().refine(isNotificationType) })
        .strict()
        .safeParse(body)
      if (!parsed.success || !isNotificationType(parsed.data.type))
        return fail(
          422,
          t('errors.invalidInput'),
          parsed.success ? {} : fieldErrors(parsed.error)
        )
      return ok(
        toNotificationItem(
          sendNotification(state, parsed.data.type, t, locale)
        ),
        201
      )
    },
    method: 'POST',
    pattern: /^\/notifications$/
  },
  {
    handler: ({ state }) => {
      const now = new Date().toISOString()
      for (const n of state.notifications) n.readAt ??= now
      return ok(undefined)
    },
    method: 'POST',
    pattern: /^\/notifications\/read-all$/
  },
  {
    handler: ({ match, state, t }) => {
      const n = state.notifications.find((x) => x.id === match[1])
      if (!n) return fail(404, t('errors.notFound'))
      n.readAt ??= new Date().toISOString()
      return ok(undefined)
    },
    method: 'PATCH',
    pattern: /^\/notifications\/([^/]+)\/read$/
  },

  // ── advisor (Phase 4) ───────────────────────────────
  {
    handler: async ({ locale, state, t }) => {
      const tip = await getTip(state, t, locale)
      saveState(state) // cache
      return ok(tip)
    },
    method: 'GET',
    pattern: /^\/advisor\/tip$/
  },
  {
    handler: async ({ locale, params, state, t }) => {
      const range = z.enum(['this', 'last']).catch('this').parse(params.range)
      const summary = await getSummary(state, range, t, locale)
      saveState(state)
      return ok(summary)
    },
    method: 'GET',
    pattern: /^\/advisor\/summary$/
  },
  {
    handler: ({ state }) => ok(chatHistory(state)),
    method: 'GET',
    pattern: /^\/advisor\/chat$/
  },
  {
    handler: ({ state }) => {
      state.advisor.chat = []
      return ok(undefined)
    },
    method: 'DELETE',
    pattern: /^\/advisor\/chat$/
  }
]

/** The subscription counter resets on the 1st (Cairo time). */
function rollUsageMonth(state: DemoState, now = new Date()) {
  const month = usageMonthKey(now)
  if (state.user.aiUsageMonth === month) return
  state.user.aiUsageMonth = month
  state.user.aiCallsThisMonth = 0
  saveState(state)
}

/**
 * The POC "backend": same paths, shapes and status codes as a real API, but
 * running in the browser on localStorage. Swap `fetcher` back to HTTP to use
 * a real API.
 */
export async function mockRequest(req: MockRequest): Promise<API<unknown>> {
  const t = getTranslator(req.locale)
  for (const route of ROUTES) {
    if (route.method !== req.method) continue
    const match = req.path.match(route.pattern)
    if (!match) continue
    const state = getState(req.locale)
    rollUsageMonth(state)
    const res = await route.handler({
      body: req.body,
      locale: req.locale,
      match,
      params: Object.fromEntries(
        Object.entries(req.params ?? {}).filter(
          ([, v]) => v !== undefined && v !== null
        )
      ),
      state,
      t
    })
    if (req.method !== 'GET' && res.success && req.path !== '/demo/reset')
      saveState(state)
    return res
  }
  return fail(404, t('errors.notFound'))
}

/**
 * Streaming endpoint (advisor chat): text deltas go to `onDelta` while the
 * answer is written; resolves with the final API response.
 */
export async function mockStream(
  req: MockRequest & {
    onDelta: (text: string) => void
    signal?: AbortSignal
  }
): Promise<API<unknown>> {
  const t = getTranslator(req.locale)
  if (req.method !== 'POST' || req.path !== '/advisor/chat')
    return fail(404, t('errors.notFound'))
  const parsed = z
    .object({
      message: z
        .string()
        .trim()
        .min(1, { message: t('advisor.errors.empty') })
        .max(500, { message: t('advisor.errors.tooLong') })
    })
    .safeParse(req.body)
  if (!parsed.success)
    return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
  const state = getState(req.locale)
  rollUsageMonth(state)
  const res = await askAdvisor(
    state,
    parsed.data.message,
    t,
    req.locale,
    req.onDelta,
    req.signal
  )
  if (res.success) saveState(state)
  return res
}
