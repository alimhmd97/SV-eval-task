import type { Category, Channel, Direction } from '@/types/enums'

import { cairoParts, cairoToUtc, isSameCairoDay } from '@/utils/dates'

import { findKnownMerchant } from './merchants'

export type SmsInput = {
  body: string
  receivedAt: Date
  sender?: string
}

export type ParsedTransaction = {
  amountPiastres: number
  category: Category
  channel: Channel
  direction: Direction
  isTransaction: true
  merchant: string
  occurredAt: Date
}

export type IgnoredSms = {
  isTransaction: false
  reason: 'ad' | 'no_amount' | 'no_direction' | 'otp'
}

export type ParseResult = IgnoredSms | ParsedTransaction

const CURRENCY = String.raw`EGP|L\.?E\.?|جم|جنيه(?:اً|ا)?|ج\.م\.?`
const NUMBER = String.raw`\d[\d,]*(?:\.\d{1,2})?`
const AMOUNT_RE = new RegExp(
  String.raw`(?:(?:${CURRENCY})\s*(${NUMBER}))|(?:(${NUMBER})\s*(?:${CURRENCY}))`,
  'i'
)

const OTP_RE =
  /\bOTP\b|one[- ]time|verification code|password|رمز التحقق|كود التحقق|رمز التفعيل|كلمة المرور|لا تشارك/i
const AD_RE =
  /%|\boffer\b|cashback|\bwin\b|استمتع|اربح|عرض خاص|احصل على|discount/i

const STRONG_DEBIT_RE =
  /charged|purchase|debited|withdraw|\bsent\b|تم خصم|تم دفع|تم سحب|تم تحويل|شراء/i
const CREDIT_RE =
  /credited|received|deposit|refund|تم إيداع|تم ايداع|تم استلام|استلمت|تم إضافة|تم اضافة/i
const WEAK_DEBIT_RE = /payment|paid|transfer|دفع|سداد/i

const CHANNEL_RULES: [RegExp, Channel][] = [
  [/instapay|انستاباي|إنستاباي/i, 'instapay'],
  [
    /vodafone cash|فودافون كاش|محفظ|wallet|orange cash|etisalat cash/i,
    'wallet'
  ],
  [/fawry|فوري/i, 'fawry'],
  [/card|بطاق|كارت/i, 'card']
]

const STOP = String.raw`(?=\s+(?:on|in|via|Ref|ref|using|was|successful)\b|\s+(?:بتاريخ|عبر|في|من|على|رقم|بقيمة)(?:\s|$)|[.,،]\s|[.,،]?$)`
const MERCHANT_RULES: { credit?: boolean; re: RegExp }[] = [
  { re: new RegExp(String.raw`\bat\s+(.+?)${STOP}`, 'i') },
  { re: new RegExp(String.raw`\bfor\s+(.+?)${STOP}`, 'i') },
  { re: new RegExp(String.raw`\bto\s+(.+?)${STOP}`, 'i') },
  { re: new RegExp(String.raw`لصالح\s+(.+?)${STOP}`) },
  { re: new RegExp(String.raw`لدى\s+(.+?)${STOP}`) },
  { re: new RegExp(String.raw`(?:إلى|الى|لـ)\s*(.+?)${STOP}`) },
  { credit: true, re: new RegExp(String.raw`\bfrom\s+(.+?)${STOP}`, 'i') },
  { credit: true, re: new RegExp(String.raw`من\s+(.+?)${STOP}`) }
]

const DATE_RE = /(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?/
const TIME_RE = /\b(\d{1,2}):(\d{2})\b/

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Arabic-Indic digits → Western, Arabic separators → ASCII. */
export function normalizeDigits(text: string) {
  return text
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/٫/g, '.')
    .replace(/٬/g, ',')
}

const toPiastres = (raw: string) =>
  Math.round(Number(raw.replace(/,/g, '')) * 100)

function detectDirection(text: string): Direction | null {
  if (STRONG_DEBIT_RE.test(text)) return 'debit'
  if (CREDIT_RE.test(text)) return 'credit'
  if (WEAK_DEBIT_RE.test(text)) return 'debit'
  return null
}

function detectChannel(text: string): Channel {
  return CHANNEL_RULES.find(([re]) => re.test(text))?.[1] ?? 'bank'
}

function cleanMerchant(raw: string) {
  const name = raw
    .replace(/\s+/g, ' ')
    .replace(/^(?:the|شركة)\s+/i, '')
    .trim()
  if (name === name.toUpperCase() && /[A-Z]/.test(name))
    return name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
  return name
}

function detectMerchant(
  text: string,
  direction: Direction,
  channel: Channel
): { category: Category; merchant: string } {
  const known = findKnownMerchant(text)
  if (known) return { category: known.category, merchant: known.name }

  for (const rule of MERCHANT_RULES) {
    if (rule.credit && direction !== 'credit') continue
    const match = text.match(rule.re)?.[1]
    if (match && match.length <= 40) {
      const isPerson = channel === 'instapay' || channel === 'wallet'
      return {
        category:
          direction === 'credit' ? 'income' : isPerson ? 'transfer' : 'other',
        merchant: cleanMerchant(match)
      }
    }
  }

  return {
    category: direction === 'credit' ? 'income' : 'other',
    merchant: channel === 'instapay' ? 'InstaPay' : 'Unknown'
  }
}

function detectDate(text: string, receivedAt: Date) {
  const date = text.match(DATE_RE)
  if (!date) return receivedAt

  const received = cairoParts(receivedAt)
  const day = Number(date[1])
  const month = Number(date[2])
  if (day < 1 || day > 31 || month < 1 || month > 12) return receivedAt

  let year = date[3] ? Number(date[3]) : received.year
  if (year < 100) year += 2000

  const time = text.match(TIME_RE)
  const candidate = time
    ? cairoToUtc(year, month, day, Number(time[1]), Number(time[2]))
    : cairoToUtc(year, month, day, 12, 0)

  // "27/12" received on 2 Jan → last year
  if (!date[3] && candidate.getTime() - receivedAt.getTime() > 86_400_000)
    return cairoToUtc(
      year - 1,
      month,
      day,
      time ? Number(time[1]) : 12,
      time ? Number(time[2]) : 0
    )

  // No time in the SMS and it's the same day → the arrival time is better
  if (!time && isSameCairoDay(candidate, receivedAt)) return receivedAt
  return candidate
}

/**
 * Parses a bank / wallet SMS into a transaction using regular expressions.
 * Used for the free plan and as the AI fallback.
 */
export function parseSms({
  body,
  receivedAt,
  sender = ''
}: SmsInput): ParseResult {
  const text = normalizeDigits(body).replace(/\s+/g, ' ').trim()
  const full = `${sender} ${text}`

  if (OTP_RE.test(text)) return { isTransaction: false, reason: 'otp' }
  if (AD_RE.test(text)) return { isTransaction: false, reason: 'ad' }

  const amount = text.match(AMOUNT_RE)
  const rawAmount = amount?.[1] ?? amount?.[2]
  if (!rawAmount || toPiastres(rawAmount) <= 0)
    return { isTransaction: false, reason: 'no_amount' }

  const direction = detectDirection(text)
  if (!direction) return { isTransaction: false, reason: 'no_direction' }

  const channel = detectChannel(full)
  const { category, merchant } = detectMerchant(text, direction, channel)

  return {
    amountPiastres: toPiastres(rawAmount),
    category,
    channel,
    direction,
    isTransaction: true,
    merchant,
    occurredAt: detectDate(text, receivedAt)
  }
}
