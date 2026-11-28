import {
  formatSmsAmount,
  NOISE_SMS,
  SMS_TEMPLATES,
  type SmsTemplateId
} from './templates'

export type SampleSms = { body: string; receivedAt: string; sender: string }

const HOUR_MS = 3_600_000

/** [template, hours before now, amount in EGP] */
const PAYMENTS: [SmsTemplateId, number, number][] = [
  ['cibSalary', 26 * 24, 18_000],
  ['nbeRent', 25 * 24, 6000],
  ['nbeElectricity', 20 * 24, 640],
  ['bmCarrefour', 5 * 24, 1325.5],
  ['instapaySend', 3 * 24, 750],
  ['cibUber', 30, 85],
  ['cibStarbucks', 6, 145],
  ['cibTalabat', 1, 320]
]

/**
 * The "Download a sample file" JSON for testing Import: 10 SMS up to `now`
 * (8 payments + 2 non-transactions), so imported rows land at the top of
 * Activity.
 */
export function buildSampleSmsFile(now = new Date()): SampleSms[] {
  const at = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * HOUR_MS)
  const payments = PAYMENTS.map(([id, hoursAgo, egp]) => {
    const t = SMS_TEMPLATES[id]
    const date = at(hoursAgo)
    return {
      body: t.body(formatSmsAmount(egp), date),
      receivedAt: date.toISOString(),
      sender: t.sender
    }
  })
  const noise = NOISE_SMS.slice(0, 2).map((sms, i) => ({
    ...sms,
    receivedAt: at((i + 1) * 48).toISOString()
  }))
  return [...payments, ...noise].sort((a, b) =>
    a.receivedAt.localeCompare(b.receivedAt)
  )
}
