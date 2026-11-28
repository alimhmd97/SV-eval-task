import type { Locale } from '@/types/enums'

import { buildSeedState, STATE_VERSION } from './seed'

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

/** Back to the seed (Settings → Reset demo data). */
export function resetState(locale: Locale) {
  saveState(buildSeedState(locale))
}

/** Read the onboarding flag without going through the API (route guards). */
export const isOnboarded = (locale: Locale) => getState(locale).user.onboarded
