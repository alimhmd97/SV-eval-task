import type { Locale } from '@/types/enums'

import type en from '@/messages/en.json'

export type Messages = typeof en

export const loadMessages = async (locale: Locale): Promise<Messages> =>
  (await import(`../../messages/${locale}.json`)).default
