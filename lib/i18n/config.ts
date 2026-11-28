import { type Locale, LOCALES } from '@/types/enums'

export const DEFAULT_LOCALE: Locale = 'en'

/**
 * Arabic is built (messages/ar.json, RTL) but hidden for now: the app is
 * English-only and the language switch is not shown. Set to true to bring it back.
 */
export const ARABIC_ENABLED = false
export const LOCALE_COOKIE = 'NEXT_LOCALE'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value)

export const dirOf = (locale: Locale) => (locale === 'ar' ? 'rtl' : 'ltr')

/** Cookie first, then the browser: Arabic if preferred, else English. */
export function resolveLocale(
  cookie: string | undefined,
  acceptLanguage: null | string | undefined
): Locale {
  if (!ARABIC_ENABLED) return DEFAULT_LOCALE
  if (isLocale(cookie)) return cookie
  const first = acceptLanguage?.split(',')[0]?.trim().toLowerCase() ?? ''
  return first.startsWith('ar') ? 'ar' : DEFAULT_LOCALE
}

/**
 * Inline script for <head>: sets lang/dir before first paint so the static
 * shell never flashes the wrong direction (see Next "preventing flash").
 */
export const LOCALE_BOOT_SCRIPT = ARABIC_ENABLED
  ? `(function(){try{var m=document.cookie.match(/(?:^|; )${LOCALE_COOKIE}=(en|ar)/);var l=m?m[1]:((navigator.language||'').toLowerCase().indexOf('ar')===0?'ar':'en');var d=document.documentElement;d.lang=l;d.dir=l==='ar'?'rtl':'ltr'}catch(e){}})()`
  : `document.documentElement.lang='en';document.documentElement.dir='ltr'`
