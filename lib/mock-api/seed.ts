import { usageMonthKey } from '@/lib/finance/usage'
import {
  formatSmsAmount,
  SMS_TEMPLATES,
  type SmsTemplateId
} from '@/lib/sms/templates'

import type { Locale, Mode, Plan } from '@/types/enums'

import { cairoParts, cairoToUtc } from '@/utils/dates'

import { syncDetectedBills } from './handlers/bills'
import { newId } from './ids'
import { ingestSms } from './ingest'
import { getTranslator } from './translator'

import type { DemoState } from './types'

import seed from '@/data/seed.json'

/** Bump when the stored shape changes so old browsers reseed. */
export const STATE_VERSION = 2
const DAY = 86_400_000

type Event = { at: Date; body: string; sender: string }

const isTemplate = (id: string): id is SmsTemplateId => id in SMS_TEMPLATES

const atCairo = (daysAgo: number, time: string, now: Date) => {
  const [h, m] = time.split(':').map(Number)
  const p = cairoParts(new Date(now.getTime() - daysAgo * DAY))
  const at = cairoToUtc(p.year, p.month, p.day, h, m)
  return at > now ? new Date(now.getTime() - 20 * 60_000) : at
}

/** data/seed.json → SMS events relative to `now` (never stale). */
function seedEvents(now: Date): Event[] {
  // Deterministic "random" so every reset tells the same story
  let state = 42
  const rand = () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
  const fromTemplate = (id: string, at: Date, amount?: number): Event[] => {
    if (!isTemplate(id)) return []
    const tpl = SMS_TEMPLATES[id]
    const [min, max] = tpl.amount
    const egp = amount ?? Math.round((min + rand() * (max - min)) * 2) / 2
    return [
      { at, body: tpl.body(formatSmsAmount(egp), at), sender: tpl.sender }
    ]
  }

  const events: Event[] = []
  const today = cairoParts(now)

  for (let delta = -2; delta <= 0; delta++) {
    const base = new Date(Date.UTC(today.year, today.month - 1 + delta, 1))
    for (const m of seed.sms.monthly) {
      const [h, min] = m.time.split(':').map(Number)
      const at = cairoToUtc(
        base.getUTCFullYear(),
        base.getUTCMonth() + 1,
        m.dayOfMonth,
        h,
        min
      )
      if (at <= now && now.getTime() - at.getTime() < 62 * DAY)
        events.push(...fromTemplate(m.template, at))
    }
  }
  for (const d of seed.sms.daily)
    events.push(
      ...fromTemplate(
        d.template,
        atCairo(d.daysAgo, d.time, now),
        'amount' in d ? d.amount : undefined
      )
    )
  for (const n of seed.sms.noise)
    events.push({
      at: atCairo(n.daysAgo, n.time, now),
      body: n.body,
      sender: n.sender
    })

  return events.sort((a, b) => a.at.getTime() - b.at.getTime())
}

/** Fresh demo state: seed SMS go through the same parser + tagger as new ones. */
export function buildSeedState(locale: Locale, now = new Date()): DemoState {
  const t = getTranslator(locale)
  const { sms, transactions } = ingestSms(
    seedEvents(now).map((e) => ({
      body: e.body,
      receivedAt: e.at,
      sender: e.sender
    })),
    [],
    t
  )

  const lastPaid = (merchant: string) =>
    [...transactions].reverse().find((tx) => tx.merchant === merchant)
      ?.occurredAt ?? null

  const state: DemoState = {
    advisor: { chat: [], summaries: {}, tip: null },
    bills: seed.bills.map((b) => ({
      category: b.category,
      dayOfMonth: b.dayOfMonth,
      detected: false,
      id: newId('bill'),
      lastPaidAt: lastPaid(b.merchant),
      merchant: b.merchant,
      usualAmountPiastres: b.usualEgp * 100
    })),
    budgets: Object.entries(seed.budgetsEgp).map(([category, egp]) => ({
      category,
      id: newId('budget'),
      monthlyLimitPiastres: egp * 100
    })),
    goals: [
      {
        id: newId('goal'),
        name: seed.goal.name,
        savedPiastres: seed.goal.savedEgp * 100,
        targetDate: new Date(
          now.getTime() + seed.goal.targetInDays * DAY
        ).toISOString(),
        targetPiastres: seed.goal.targetEgp * 100
      }
    ],
    notifications: seed.notifications.map((n) => ({
      body: n.body,
      createdAt: new Date(now.getTime() - n.hoursAgo * 3_600_000).toISOString(),
      id: newId('ntf'),
      params: Object.fromEntries(
        Object.entries(n.params).filter(([, v]) => v !== undefined)
      ) as Record<string, number | string>,
      readAt:
        'read' in n && n.read
          ? new Date(
              now.getTime() - (n.hoursAgo - 24) * 3_600_000
            ).toISOString()
          : null,
      title: n.title,
      type: n.type
    })),
    sentKeys: [],
    sms,
    transactions,
    user: {
      aiCallsThisMonth: seed.user.aiCallsThisMonth,
      aiUsageMonth: usageMonthKey(now),
      apiKeyLast4: null,
      hasApiKey: false,
      id: 'demo-user',
      locale,
      mode: seed.user.mode as Mode,
      monthlyBudgetPiastres: seed.user.monthlyBudgetEgp * 100,
      name: seed.user.name,
      onboarded: false,
      plan: seed.user.plan as Plan,
      subscription: null
    },
    version: STATE_VERSION
  }
  // Recurring payments in the SMS history that aren't in the seed's bills
  syncDetectedBills(state)
  return state
}

/**
 * "Start from scratch": no SMS, transactions, bills, goals or alerts. Category
 * limits keep the seed's defaults (editable) so Detailed mode has budget rows.
 */
export function buildEmptyState(locale: Locale, now = new Date()): DemoState {
  const base = buildSeedState(locale, now)
  return {
    ...base,
    bills: [],
    goals: [],
    notifications: [],
    sms: [],
    transactions: [],
    user: {
      ...base.user,
      aiCallsThisMonth: 0,
      mode: 'detailed',
      monthlyBudgetPiastres: 0
    }
  }
}
