import { z } from 'zod'

import {
  BUCKETS,
  CATEGORIES,
  CATEGORY_BUCKET,
  LOCALES,
  MODES,
  TAG_ACTIONS
} from '@/types/enums'

import { startOfCairoMonth } from '@/utils/dates'

import {
  homeSummary,
  insights,
  listBills,
  listBudgets,
  listNotifications,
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
  match: RegExpMatchArray
  params: Record<string, unknown>
  state: DemoState
  t: Translator
}
type Route = {
  handler: (ctx: Ctx) => API<unknown>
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

const rangeFilter = (range: string | undefined, now = new Date()) => {
  if (range === 'this') return { from: startOfCairoMonth(now) }
  if (range === 'last')
    return { from: startOfCairoMonth(now, -1), to: startOfCairoMonth(now) }
  if (range === 'three') return { from: startOfCairoMonth(now, -2) }
  return {}
}

const ROUTES: Route[] = [
  // ── demo ────────────────────────────────────────
  {
    handler: ({ state }) => {
      resetState(state.user.locale)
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

  // ── transactions ───────────────────────────────────
  {
    handler: ({ params, state, t }) => {
      const parsed = z
        .object({
          bucket: z.enum(BUCKETS).optional(),
          cursor: z.string().optional(),
          limit: z.coerce.number().min(1).max(50).default(20),
          range: z.enum(['this', 'last', 'three']).optional(),
          tag: z.enum(TAG_ACTIONS).optional()
        })
        .safeParse(params)
      if (!parsed.success)
        return fail(422, t('errors.invalidInput'), fieldErrors(parsed.error))
      const { bucket, cursor, limit, range, tag } = parsed.data
      const { from, to } = rangeFilter(range)

      const rows = state.transactions
        .filter(
          (r) =>
            (!bucket || r.bucket === bucket) &&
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
    // Phase 3: users with an AI plan go through the AI tagger first
    handler: ({ body, state, t }) => {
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
      const { sms, transactions } = ingestSms(
        parsed.data.messages.map((m) => ({
          ...m,
          receivedAt:
            m.receivedAt && !Number.isNaN(Date.parse(m.receivedAt))
              ? new Date(m.receivedAt)
              : now
        })),
        state.transactions,
        t
      )
      state.sms.push(...sms)
      state.transactions.push(...transactions)
      for (const bill of state.bills) {
        const paid = transactions
          .filter((tx) => tx.merchant === bill.merchant)
          .at(-1)
        if (paid && (!bill.lastPaidAt || paid.occurredAt > bill.lastPaidAt))
          bill.lastPaidAt = paid.occurredAt
      }
      return ok(
        {
          created: transactions.map((r) => toTransaction(r, t)),
          ignored: sms.length - transactions.length
        },
        201
      )
    },
    method: 'POST',
    pattern: /^\/sms\/parse$/
  },

  // ── budgets, goals, bills, notifications, insights ─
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
    handler: ({ params, state }) =>
      ok(
        listNotifications(
          state,
          z.coerce.number().min(1).max(50).catch(20).parse(params.limit)
        )
      ),
    method: 'GET',
    pattern: /^\/notifications$/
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
  }
]

/**
 * The POC "backend": same paths, shapes and status codes as the Route
 * Handlers in docs/dev/data-layer.md, but running in the browser on
 * localStorage. Swap `fetcher` back to HTTP to use a real API.
 */
export function mockRequest(req: MockRequest): API<unknown> {
  const t = getTranslator(req.locale)
  for (const route of ROUTES) {
    if (route.method !== req.method) continue
    const match = req.path.match(route.pattern)
    if (!match) continue
    const state = getState(req.locale)
    const res = route.handler({
      body: req.body,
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
