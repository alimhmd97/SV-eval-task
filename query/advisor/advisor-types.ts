import type { NotificationItem } from '@/query/notifications'

export type AdviceSource = 'ai' | 'rules'

/** `aiFallback`: an AI plan is on but the AI couldn't answer → rules. */
export type Tip = { aiFallback: boolean; source: AdviceSource; text: string }

export type MonthSummaryAdvice = {
  aiFallback: boolean
  headline: string
  points: string[]
  source: AdviceSource
}

export type ChatMessage = {
  createdAt: string
  id: string
  role: 'assistant' | 'user'
  source: AdviceSource | null
  text: string
}

export type ChatLock = 'needsDetailed' | 'needsPlan' | null

export type ChatHistory = {
  lock: ChatLock
  messages: ChatMessage[]
  usage: { cap: null | number; used: number }
}

export type ChatReply = {
  aiFallback: boolean
  notification: NotificationItem | null
  reply: ChatMessage
  usage: { cap: null | number; used: number }
}
