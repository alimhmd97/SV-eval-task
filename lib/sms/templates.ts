import { cairoParts } from '@/utils/dates'

export type SmsTemplate = {
  /** Typical amount range in EGP, used for random "simulated" messages. */
  amount: [number, number]
  body: (amountEgp: string, date: Date) => string
  id: string
  sender: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const dm = (d: Date) => {
  const p = cairoParts(d)
  return `${pad(p.day)}/${pad(p.month)}`
}
const dmy = (d: Date) => {
  const p = cairoParts(d)
  return `${pad(p.day)}-${pad(p.month)}-${p.year}`
}
const hm = (d: Date) => {
  const p = cairoParts(d)
  return `${pad(p.hour)}:${pad(p.minute)}`
}

export const formatSmsAmount = (egp: number) =>
  egp.toLocaleString('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  })

/** Realistic Egyptian bank / wallet SMS formats (Arabic and English). */
export const SMS_TEMPLATES = {
  bmCarrefour: {
    amount: [600, 2200],
    body: (a, d) =>
      `Banque Misr: Purchase of EGP ${a} with card **5678 at CARREFOUR MAADI on ${dmy(d)}.`,
    id: 'bmCarrefour',
    sender: 'BanqueMisr'
  },
  bmSpinneys: {
    amount: [400, 1500],
    body: (a, d) =>
      `بنك مصر: تم شراء بقيمة ${a} جم ببطاقتكم **5678 لدى سبينيس بتاريخ ${dm(d)}`,
    id: 'bmSpinneys',
    sender: 'BanqueMisr'
  },
  cibSalary: {
    amount: [18000, 18000],
    body: (a, d) =>
      `CIB: Your account **1234 was credited with EGP ${a} SALARY on ${dm(d)}.`,
    id: 'cibSalary',
    sender: 'CIB'
  },
  cibStarbucks: {
    amount: [95, 220],
    body: (a, d) =>
      `Your CIB card ending 4321 was charged EGP ${a} at STARBUCKS ZAMALEK on ${dm(d)} ${hm(d)}.`,
    id: 'cibStarbucks',
    sender: 'CIB'
  },
  cibTalabat: {
    amount: [180, 520],
    body: (a, d) =>
      `Your CIB card ending 4321 was charged EGP ${a} at TALABAT on ${dm(d)} ${hm(d)}. Available balance EGP 12,340.50`,
    id: 'cibTalabat',
    sender: 'CIB'
  },
  cibUber: {
    amount: [55, 190],
    body: (a, d) =>
      `Your CIB card ending 4321 was charged EGP ${a} at UBER TRIP on ${dm(d)} ${hm(d)}.`,
    id: 'cibUber',
    sender: 'CIB'
  },
  fawryInternet: {
    amount: [550, 550],
    body: (a) =>
      `Fawry: Payment of EGP ${a} for WE Internet successful. Ref 99887766`,
    id: 'fawryInternet',
    sender: 'Fawry'
  },
  fawryPhone: {
    amount: [300, 300],
    body: (a) =>
      `فوري: تم سداد فاتورة فودافون بقيمة ${a} جنيه بنجاح. رقم العملية 556677`,
    id: 'fawryPhone',
    sender: 'Fawry'
  },
  instapaySend: {
    amount: [200, 1500],
    body: (a, d) =>
      `InstaPay: You sent EGP ${a} to Ahmed M. Ref 12345678. ${dmy(d)}`,
    id: 'instapaySend',
    sender: 'InstaPay'
  },
  instapaySendAr: {
    amount: [150, 800],
    body: (a) =>
      `تم تحويل ${a} جنيه إلى محمد علي عبر InstaPay. رقم المرجع 4455`,
    id: 'instapaySendAr',
    sender: 'InstaPay'
  },
  nbeAtm: {
    amount: [1000, 3000],
    body: (a, d) =>
      `البنك الأهلي: تم سحب ${a} جم من ماكينة الصراف الآلي بتاريخ ${dm(d)}. الرصيد المتاح 7,450.00 جم`,
    id: 'nbeAtm',
    sender: 'NBE'
  },
  nbeElectricity: {
    amount: [480, 720],
    body: (a, d) =>
      `تم خصم ${a} جم من حسابكم رقم ***1234 لصالح شركة الكهرباء بتاريخ ${dm(d)}. الرصيد المتاح 8,200.00 جم`,
    id: 'nbeElectricity',
    sender: 'NBE'
  },
  nbeRent: {
    amount: [6000, 6000],
    body: (a, d) =>
      `NBE: EGP ${a} transferred from your account ***1234 for RENT on ${dm(d)}.`,
    id: 'nbeRent',
    sender: 'NBE'
  },
  nbeTalabatAr: {
    amount: [150, 480],
    body: (a, d) =>
      `تم خصم ${a} جم من بطاقتكم المنتهية ب 9876 لدى طلبات بتاريخ ${dm(d)} ${hm(d)}`,
    id: 'nbeTalabatAr',
    sender: 'NBE'
  },
  vfCashNetflix: {
    amount: [240, 240],
    body: (a) =>
      `تم دفع ${a} جنيه لـ Netflix من محفظة فودافون كاش. رصيدك الحالي 1,020.00 جنيه`,
    id: 'vfCashNetflix',
    sender: 'VF-Cash'
  },
  vfCashReceive: {
    amount: [300, 1200],
    body: (a) =>
      `تم استلام ${a} جنيه من 01012345678 على محفظة فودافون كاش. رصيدك الحالي 1,820.00 جنيه`,
    id: 'vfCashReceive',
    sender: 'VF-Cash'
  },
  wataniyaFuel: {
    amount: [350, 700],
    body: (a, d) =>
      `Your CIB card ending 4321 was charged EGP ${a} at WATANIYA PETROLEUM on ${dm(d)} ${hm(d)}.`,
    id: 'wataniyaFuel',
    sender: 'CIB'
  }
} satisfies Record<string, SmsTemplate>

export type SmsTemplateId = keyof typeof SMS_TEMPLATES

/** SMS that are not transactions and must be ignored. */
export const NOISE_SMS = [
  { body: 'Your OTP is 482913. Do not share it with anyone.', sender: 'CIB' },
  { body: 'رمز التحقق الخاص بك هو 7731. لا تشاركه مع أحد.', sender: 'NBE' },
  {
    body: 'Get 20% cashback on Talabat with your CIB credit card! T&Cs apply.',
    sender: 'CIB'
  },
  {
    body: 'عرض خاص: احصل على 50 جنيه عند أول تحويل عبر InstaPay',
    sender: 'InstaPay'
  },
  { body: 'Your balance is EGP 5,000.00 as of today.', sender: 'NBE' }
] as const

const randomBetween = (min: number, max: number) =>
  min + Math.random() * (max - min)

/** A random realistic transactional SMS, used by "Simulate incoming SMS". */
export function randomSms(now = new Date()) {
  const list = Object.values(SMS_TEMPLATES) as SmsTemplate[]
  const template = list[Math.floor(Math.random() * list.length)]
  const [min, max] = template.amount
  const amount = Math.round(randomBetween(min, max) * 2) / 2
  return {
    body: template.body(formatSmsAmount(amount), now),
    sender: template.sender
  }
}
