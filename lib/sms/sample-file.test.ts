import { describe, expect, it } from 'bun:test'

import { parseSms } from './regex-parser'
import { buildSampleSmsFile } from './sample-file'

describe('buildSampleSmsFile', () => {
  const now = new Date('2026-11-28T12:00:00Z')
  const file = buildSampleSmsFile(now)

  it('has 10 messages, none in the future, newest within a day', () => {
    expect(file).toHaveLength(10)
    expect(file.every((m) => Date.parse(m.receivedAt) <= now.getTime())).toBe(
      true
    )
    expect(now.getTime() - Date.parse(file.at(-1)!.receivedAt)).toBeLessThan(
      86_400_000
    )
  })

  it('parses into 8 transactions and 2 ignored', () => {
    const tx = file.filter(
      (m) =>
        parseSms({ ...m, receivedAt: new Date(m.receivedAt) }).isTransaction
    )
    expect(tx).toHaveLength(8)
  })
})
