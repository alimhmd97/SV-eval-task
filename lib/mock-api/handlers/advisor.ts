import { aiChat, aiSummary, aiTip } from '@/lib/ai/client'
import { answerQuestion, monthSummary, pickTip } from '@/lib/finance/advice'
import { aiUsage, crossedCapWarning } from '@/lib/finance/usage'

import type {
  ChatHistory,
  ChatLock,
  ChatMessage,
  MonthSummaryAdvice,
  Tip
} from '@/query/advisor'

import type { Locale } from '@/types/enums'

import { startOfCairoDay, startOfCairoMonth } from '@/utils/dates'

import { newId } from '../ids'
import { fail, ok } from '../respond'
import { adviceFacts, aiContext, renderLine } from './facts'
import { sendNotification } from './notifications'
import { AI_CAP, aiOn } from './read-models'

import type { Translator } from '../translator'
import type { ChatMessageRecord, DemoState } from '../types'

const DAY = 86_400_000
const HISTORY_LIMIT = 50

const dayIndex = (now: Date) => Math.floor(startOfCairoDay(now).getTime() / DAY)

/** Tip of the day: AI for AI plans, rule-based from real data otherwise. Cached per day. */
export async function getTip(
  state: DemoState,
  t: Translator,
  locale: Locale,
  now = new Date()
): Promise<Tip> {
  const ai = aiOn(state.user)
  const key = `${dayIndex(now)}:${locale}:${ai ? 'ai' : 'rules'}`
  const cached = state.advisor.tip
  if (cached?.key === key)
    return { aiFallback: false, source: cached.source, text: cached.value }

  const facts = adviceFacts(state, now)
  if (ai) {
    const res = await aiTip(state.user.plan, {
      context: aiContext(facts, t),
      locale
    })
    if (res.ok) {
      state.advisor.tip = { key, source: 'ai', value: res.data.tip }
      return { aiFallback: false, source: 'ai', text: res.data.tip }
    }
  }
  const text = renderLine(t, locale, pickTip(facts, dayIndex(now)))
  // Don't cache a fallback: the AI may be back on the next refresh
  if (!ai) state.advisor.tip = { key, source: 'rules', value: text }
  return { aiFallback: ai, source: 'rules', text }
}

/** Month summary for this or last month. Cached per month + language + source. */
export async function getSummary(
  state: DemoState,
  range: 'last' | 'this',
  t: Translator,
  locale: Locale,
  now = new Date()
): Promise<MonthSummaryAdvice> {
  const offset = range === 'last' ? -1 : 0
  const ai = aiOn(state.user)
  // "this" month changes every day; "last" is final
  const period =
    range === 'last'
      ? startOfCairoMonth(now, -1).toISOString()
      : `${dayIndex(now)}:${state.transactions.length}`
  const key = `${range}:${period}:${locale}:${ai ? 'ai' : 'rules'}`
  const cached = state.advisor.summaries[range]
  if (cached?.key === key)
    return { aiFallback: false, source: cached.source, ...cached.value }

  const facts = adviceFacts(state, now, offset)
  if (ai) {
    const res = await aiSummary(state.user.plan, {
      context: {
        ...aiContext(facts, t),
        period: range === 'last' ? 'last month' : 'this month so far'
      },
      locale
    })
    if (res.ok) {
      state.advisor.summaries[range] = { key, source: 'ai', value: res.data }
      return { aiFallback: false, source: 'ai', ...res.data }
    }
  }
  const s = monthSummary(facts)
  const value = {
    headline: renderLine(t, locale, s.headline),
    points: s.points.map((p) => renderLine(t, locale, p))
  }
  if (!ai) state.advisor.summaries[range] = { key, source: 'rules', value }
  return { aiFallback: ai, source: 'rules', ...value }
}

/** Spec: the advisor chat needs an AI plan and Detailed mode. */
export const chatLock = (state: DemoState): ChatLock =>
  state.user.plan === 'free'
    ? 'needsPlan'
    : state.user.mode === 'simple'
      ? 'needsDetailed'
      : null

const usageOf = (state: DemoState) => ({
  cap: state.user.plan === 'sub' ? AI_CAP : null,
  used: state.user.aiCallsThisMonth
})

export const toChatMessage = (r: ChatMessageRecord): ChatMessage => ({ ...r })

export const chatHistory = (state: DemoState): ChatHistory => ({
  lock: chatLock(state),
  messages: state.advisor.chat.map(toChatMessage),
  usage: usageOf(state)
})

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (signal?.aborted) return resolve()
    setTimeout(resolve, ms)
  })

/**
 * One advisor question: gate (plan, mode, cap) → stream the answer from the
 * AI proxy, or a rule-based answer from the user's numbers (streamed word by
 * word so the UI is the same) → save both messages and count usage.
 */
export async function askAdvisor(
  state: DemoState,
  question: string,
  t: Translator,
  locale: Locale,
  onDelta: (text: string) => void,
  signal?: AbortSignal,
  now = new Date()
): Promise<API<unknown>> {
  const lock = chatLock(state)
  if (lock) return fail(403, t(`advisor.locked.${lock}.title`))
  const { plan } = state.user
  if (plan === 'sub' && aiUsage(state.user.aiCallsThisMonth, AI_CAP).overCap)
    return fail(429, t('advisor.errors.cap', { cap: AI_CAP }))

  const history = state.advisor.chat.slice(-10)
  state.advisor.chat.push({
    createdAt: now.toISOString(),
    id: newId('msg'),
    role: 'user',
    source: null,
    text: question
  })

  const facts = adviceFacts(state, now)
  let text = ''
  let source: 'ai' | 'rules' = 'rules'
  let aiFallback = false

  if (aiOn(state.user)) {
    const res = await aiChat(
      plan,
      {
        context: aiContext(facts, t),
        locale,
        messages: [
          ...history.map((m) => ({ content: m.text, role: m.role })),
          { content: question, role: 'user' as const }
        ]
      },
      (delta) => {
        text += delta
        onDelta(delta)
      },
      signal
    )
    if (res.ok) {
      text = res.data
      source = 'ai'
    } else {
      aiFallback = !text
    }
  }

  if (source === 'rules' && !text) {
    const answer = answerQuestion(question, facts)
      .map((line) => renderLine(t, locale, line))
      .join('\n\n')
    for (const word of answer.split(/(\s+)/)) {
      if (signal?.aborted) break
      text += word
      onDelta(word)
      if (word.trim()) await wait(18, signal)
    }
  }

  const reply: ChatMessageRecord = {
    createdAt: new Date().toISOString(),
    id: newId('msg'),
    role: 'assistant',
    source,
    text: text.trim()
  }
  state.advisor.chat.push(reply)
  state.advisor.chat = state.advisor.chat.slice(-HISTORY_LIMIT)

  const before = state.user.aiCallsThisMonth
  state.user.aiCallsThisMonth = before + 1
  const notification =
    plan === 'sub' && crossedCapWarning(before, before + 1, AI_CAP)
      ? sendNotification(state, 'ai_cap_80', t, locale, now)
      : null

  return ok({
    aiFallback,
    notification,
    reply: toChatMessage(reply),
    usage: usageOf(state)
  })
}
