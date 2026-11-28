import type { Transaction } from '@/query/transactions'

export type ParseSmsInput = {
  messages: { body: string; receivedAt?: string; sender?: string }[]
}

export type ParseSmsResult = {
  created: Transaction[]
  ignored: number
}
