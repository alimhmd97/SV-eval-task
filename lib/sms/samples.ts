import type { Category, Channel, Direction } from '@/types/enums'

import type { IgnoredSms } from './regex-parser'

type ExpectedTransaction = {
  amountPiastres: number
  category: Category
  channel: Channel
  direction: Direction
  isTransaction: true
  merchant: string
}

export type SmsSample = {
  body: string
  expected: ExpectedTransaction | IgnoredSms
  sender: string
}

/** Every sample has an expected parse result (see regex-parser.test.ts). */
export const SMS_SAMPLES: SmsSample[] = [
  {
    body: 'Your CIB card ending 4321 was charged EGP 450.00 at TALABAT on 27/11 21:40. Available balance EGP 12,340.50',
    expected: {
      amountPiastres: 45000,
      category: 'food_delivery',
      channel: 'card',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Talabat'
    },
    sender: 'CIB'
  },
  {
    body: 'تم خصم ٤٥٠٫٠٠ جم من بطاقتكم المنتهية ب 9876 لدى طلبات بتاريخ 27/11',
    expected: {
      amountPiastres: 45000,
      category: 'food_delivery',
      channel: 'card',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Talabat'
    },
    sender: 'NBE'
  },
  {
    body: 'تم خصم 600.00 جم من حسابكم رقم ***1234 لصالح شركة الكهرباء بتاريخ 05/11. الرصيد المتاح 8,200.00 جم',
    expected: {
      amountPiastres: 60000,
      category: 'utilities',
      channel: 'bank',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Electricity'
    },
    sender: 'NBE'
  },
  {
    body: 'Banque Misr: Purchase of EGP 1,250.00 with card **5678 at CARREFOUR MAADI on 12-11-2026.',
    expected: {
      amountPiastres: 125000,
      category: 'groceries',
      channel: 'card',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Carrefour'
    },
    sender: 'BanqueMisr'
  },
  {
    body: 'InstaPay: You sent EGP 500.00 to Ahmed M. Ref 12345678. 15-11-2026',
    expected: {
      amountPiastres: 50000,
      category: 'transfer',
      channel: 'instapay',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Ahmed M'
    },
    sender: 'InstaPay'
  },
  {
    body: 'تم تحويل 300.00 جنيه إلى محمد علي عبر InstaPay. رقم المرجع 4455',
    expected: {
      amountPiastres: 30000,
      category: 'transfer',
      channel: 'instapay',
      direction: 'debit',
      isTransaction: true,
      merchant: 'محمد علي'
    },
    sender: 'InstaPay'
  },
  {
    body: 'تم دفع 240.00 جنيه لـ Netflix من محفظة فودافون كاش. رصيدك الحالي 1,020.00 جنيه',
    expected: {
      amountPiastres: 24000,
      category: 'subscriptions',
      channel: 'wallet',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Netflix'
    },
    sender: 'VF-Cash'
  },
  {
    body: 'تم استلام 1,000.00 جنيه من 01012345678 على محفظة فودافون كاش. رصيدك الحالي 1,820.00 جنيه',
    expected: {
      amountPiastres: 100000,
      category: 'income',
      channel: 'wallet',
      direction: 'credit',
      isTransaction: true,
      merchant: '01012345678'
    },
    sender: 'VF-Cash'
  },
  {
    body: 'Fawry: Payment of EGP 550.00 for WE Internet successful. Ref 99887766',
    expected: {
      amountPiastres: 55000,
      category: 'internet',
      channel: 'fawry',
      direction: 'debit',
      isTransaction: true,
      merchant: 'WE Internet'
    },
    sender: 'Fawry'
  },
  {
    body: 'فوري: تم سداد فاتورة فودافون بقيمة 300.00 جنيه بنجاح. رقم العملية 556677',
    expected: {
      amountPiastres: 30000,
      category: 'phone',
      channel: 'fawry',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Vodafone'
    },
    sender: 'Fawry'
  },
  {
    body: 'CIB: Your account **1234 was credited with EGP 18,000.00 SALARY on 01/11.',
    expected: {
      amountPiastres: 1800000,
      category: 'income',
      channel: 'bank',
      direction: 'credit',
      isTransaction: true,
      merchant: 'Salary'
    },
    sender: 'CIB'
  },
  {
    body: 'Your CIB card ending 4321 was charged EGP 85.50 at UBER TRIP on 20/11 08:15.',
    expected: {
      amountPiastres: 8550,
      category: 'transport',
      channel: 'card',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Uber'
    },
    sender: 'CIB'
  },
  {
    body: 'البنك الأهلي: تم سحب 2,000.00 جم من ماكينة الصراف الآلي بتاريخ 18/11. الرصيد المتاح 7,450.00 جم',
    expected: {
      amountPiastres: 200000,
      category: 'cash',
      channel: 'bank',
      direction: 'debit',
      isTransaction: true,
      merchant: 'ATM'
    },
    sender: 'NBE'
  },
  {
    body: 'NBE: EGP 6,000.00 transferred from your account ***1234 for RENT on 01/11.',
    expected: {
      amountPiastres: 600000,
      category: 'rent',
      channel: 'bank',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Rent'
    },
    sender: 'NBE'
  },
  {
    body: 'Your CIB card ending 4321 was charged LE 320 at ZOOBA DOKKI on 22/11 14:05.',
    expected: {
      amountPiastres: 32000,
      category: 'other',
      channel: 'card',
      direction: 'debit',
      isTransaction: true,
      merchant: 'Zooba Dokki'
    },
    sender: 'CIB'
  },
  {
    body: 'Your OTP is 482913. Do not share it with anyone.',
    expected: { isTransaction: false, reason: 'otp' },
    sender: 'CIB'
  },
  {
    body: 'رمز التحقق الخاص بك هو 7731. لا تشاركه مع أحد.',
    expected: { isTransaction: false, reason: 'otp' },
    sender: 'NBE'
  },
  {
    body: 'Get 20% cashback on Talabat with your CIB credit card! T&Cs apply.',
    expected: { isTransaction: false, reason: 'ad' },
    sender: 'CIB'
  },
  {
    body: 'عرض خاص: احصل على 50 جنيه عند أول تحويل عبر InstaPay',
    expected: { isTransaction: false, reason: 'ad' },
    sender: 'InstaPay'
  },
  {
    body: 'Your balance is EGP 5,000.00 as of today.',
    expected: { isTransaction: false, reason: 'no_direction' },
    sender: 'NBE'
  },
  {
    body: 'Welcome to CIB mobile banking.',
    expected: { isTransaction: false, reason: 'no_amount' },
    sender: 'CIB'
  }
]
