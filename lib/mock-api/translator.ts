import { createTranslator } from 'next-intl'

import type { Locale } from '@/types/enums'

import ar from '@/messages/ar.json'
import en from '@/messages/en.json'

const MESSAGES = { ar, en } as const

/** Translator for the mock API (validation messages, tag reasons). */
export const getTranslator = (locale: Locale) =>
  createTranslator({ locale, messages: MESSAGES[locale] as typeof en })

export type Translator = ReturnType<typeof getTranslator>
