import type { Category } from '@/types/enums'

type KnownMerchant = { category: Category; match: RegExp; name: string }

/**
 * Known merchants, matched against the whole SMS body. Order matters: the
 * first match wins, so specific names come before generic words.
 */
export const KNOWN_MERCHANTS: KnownMerchant[] = [
  { category: 'food_delivery', match: /talabat|طلبات/i, name: 'Talabat' },
  { category: 'food_delivery', match: /elmenus|المنيوز/i, name: 'elmenus' },
  { category: 'transport', match: /uber|أوبر|اوبر/i, name: 'Uber' },
  { category: 'transport', match: /careem|كريم/i, name: 'Careem' },
  { category: 'groceries', match: /carrefour|كارفور/i, name: 'Carrefour' },
  { category: 'groceries', match: /spinneys|سبينيس/i, name: 'Spinneys' },
  { category: 'groceries', match: /seoudi|سعودي ماركت/i, name: 'Seoudi' },
  {
    category: 'utilities',
    match: /electricity|الكهرباء|كهرباء/i,
    name: 'Electricity'
  },
  {
    category: 'internet',
    match: /WE Internet|المصرية للاتصالات|\bWE\b/,
    name: 'WE Internet'
  },
  { category: 'subscriptions', match: /netflix|نتفليكس/i, name: 'Netflix' },
  { category: 'subscriptions', match: /spotify|سبوتيفاي/i, name: 'Spotify' },
  {
    category: 'phone',
    match: /vodafone (?:bill|mobile)|فاتورة فودافون/i,
    name: 'Vodafone'
  },
  {
    category: 'dining',
    match: /starbucks|ستاربكس|costa|كوستا/i,
    name: 'Starbucks'
  },
  { category: 'dining', match: /mcdonald|ماكدونالدز/i, name: "McDonald's" },
  { category: 'fuel', match: /wataniya|وطنية|shell|شل /i, name: 'Wataniya' },
  {
    category: 'health',
    match: /el ezaby|العزبي|pharmacy|صيدلية/i,
    name: 'El Ezaby Pharmacy'
  },
  { category: 'shopping', match: /amazon|أمازون/i, name: 'Amazon' },
  { category: 'shopping', match: /\bnoon\b/i, name: 'noon' },
  { category: 'rent', match: /\brent\b|إيجار|ايجار/i, name: 'Rent' },
  { category: 'income', match: /salary|راتب|مرتب/i, name: 'Salary' },
  { category: 'cash', match: /\bATM\b|صراف|سحب نقدي/i, name: 'ATM' }
]

export const findKnownMerchant = (text: string) =>
  KNOWN_MERCHANTS.find((m) => m.match.test(text))
