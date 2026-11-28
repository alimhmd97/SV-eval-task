import { describe, expect, test } from 'bun:test'

import { cairoParts } from '@/utils/dates'

import { normalizeDigits, parseSms } from './regex-parser'
import { SMS_SAMPLES } from './samples'
import { NOISE_SMS, SMS_TEMPLATES } from './templates'

const RECEIVED = new Date('2026-11-28T10:00:00Z')

describe('parseSms — samples', () => {
  for (const sample of SMS_SAMPLES) {
    test(sample.body.slice(0, 48), () => {
      const result = parseSms({ ...sample, receivedAt: RECEIVED })
      expect(result).toMatchObject(sample.expected)
    })
  }
})

describe('parseSms — templates', () => {
  for (const template of Object.values(SMS_TEMPLATES)) {
    test(`${template.id} is a transaction with the right amount`, () => {
      const date = new Date('2026-11-20T17:30:00Z')
      const result = parseSms({
        body: template.body('1,234.50', date),
        receivedAt: date,
        sender: template.sender
      })
      expect(result.isTransaction).toBe(true)
      if (result.isTransaction) expect(result.amountPiastres).toBe(123450)
    })
  }

  test('noise SMS are ignored', () => {
    for (const sms of NOISE_SMS)
      expect(parseSms({ ...sms, receivedAt: RECEIVED }).isTransaction).toBe(
        false
      )
  })
})

describe('parseSms — dates', () => {
  test('uses date and time from the SMS (Cairo time)', () => {
    const result = parseSms({
      body: SMS_SAMPLES[0].body,
      receivedAt: RECEIVED
    })
    if (!result.isTransaction) throw new Error('expected a transaction')
    const p = cairoParts(result.occurredAt)
    expect([p.day, p.month, p.hour, p.minute]).toEqual([27, 11, 21, 40])
  })

  test('a date in the future without a year belongs to last year', () => {
    const result = parseSms({
      body: 'Your CIB card ending 4321 was charged EGP 100.00 at TALABAT on 30/12 10:00.',
      receivedAt: new Date('2026-01-02T10:00:00Z')
    })
    if (!result.isTransaction) throw new Error('expected a transaction')
    expect(cairoParts(result.occurredAt).year).toBe(2025)
  })

  test('falls back to the arrival time', () => {
    const result = parseSms({
      body: SMS_SAMPLES[8].body,
      receivedAt: RECEIVED
    })
    if (!result.isTransaction) throw new Error('expected a transaction')
    expect(result.occurredAt.toISOString()).toBe(RECEIVED.toISOString())
  })
})

test('normalizeDigits converts Arabic-Indic digits', () => {
  expect(normalizeDigits('٤٥٠٫٧٥ و ١٬٢٠٠')).toBe('450.75 و 1,200')
})
