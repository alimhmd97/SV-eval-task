import type { Locale } from '@/types/enums'

import { buildEmptyState, buildSeedState, STATE_VERSION } from './seed'

import type { DemoState } from './types'

const STORAGE_KEY = 'flous-demo-state'

let memory: DemoState | null = null

/** Demo data lives in localStorage; first load imports data/seed.json. */
export function getState(locale: Locale): DemoState {
  if (memory) return memory
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as DemoState) : null
    if (parsed?.version === STATE_VERSION) return (memory = parsed)
  } catch {
    // corrupted or unavailable storage → reseed
  }
  memory = buildSeedState(locale)
  saveState(memory)
  return memory
}

export function saveState(state: DemoState) {
  memory = state
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // private mode / quota: keep working in memory
  }
}

export type StartData = 'demo' | 'empty'

/**
 * Settings → Reset data, or the onboarding "How do you want to start?" step:
 * demo data from data/seed.json, or an empty account. The plan and the API
 * key (session only) are kept so AI stays on.
 */
export function resetState(locale: Locale, data: StartData = 'demo') {
  const previous = memory?.user
  const next =
    data === 'empty' ? buildEmptyState(locale) : buildSeedState(locale)
  if (previous)
    Object.assign(next.user, {
      apiKeyLast4: previous.apiKeyLast4,
      hasApiKey: previous.hasApiKey,
      plan: previous.plan,
      subscription: previous.subscription
    })
  saveState(next)
}

/** Read the onboarding flag without going through the API (route guards). */
export const isOnboarded = (locale: Locale) => getState(locale).user.onboarded
