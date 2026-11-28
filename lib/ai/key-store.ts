/**
 * BYOK key, browser side. POC decision: the key lives in sessionStorage only
 * (gone when the tab closes) and is sent to our AI proxy per request. Only
 * `sk-or-…last4` is saved with the user record. Never log it.
 */
const KEY = 'flous-byok-key'

const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}

let memory: null | string = null

export const getApiKey = () => storage()?.getItem(KEY) ?? memory

export const hasSessionApiKey = () => !!getApiKey()

export function setApiKey(value: string) {
  memory = value
  try {
    storage()?.setItem(KEY, value)
  } catch {
    // storage blocked: keep it in memory for this page
  }
}

export function clearApiKey() {
  memory = null
  storage()?.removeItem(KEY)
}

export const maskApiKey = (last4: null | string) =>
  last4 ? `sk-or-…${last4}` : ''
