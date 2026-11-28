import {
  ArrowLeftRight,
  Banknote,
  Bike,
  Car,
  CircleDollarSign,
  Clapperboard,
  Coffee,
  Fuel,
  HeartPulse,
  House,
  type LucideIcon,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Wifi,
  Zap
} from 'lucide-react'

import { cn } from '@/utils'

const ICONS: Record<string, { className: string; icon: LucideIcon }> = {
  cash: {
    className: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    icon: Banknote
  },
  dining: {
    className: 'bg-orange-500/12 text-orange-600 dark:text-orange-400',
    icon: Coffee
  },
  food_delivery: {
    className: 'bg-orange-500/12 text-orange-600 dark:text-orange-400',
    icon: Bike
  },
  fuel: {
    className: 'bg-slate-500/12 text-slate-600 dark:text-slate-300',
    icon: Fuel
  },
  groceries: {
    className: 'bg-lime-500/12 text-lime-700 dark:text-lime-400',
    icon: ShoppingCart
  },
  health: {
    className: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
    icon: HeartPulse
  },
  income: {
    className: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    icon: CircleDollarSign
  },
  internet: {
    className: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    icon: Wifi
  },
  other: {
    className: 'bg-zinc-500/12 text-zinc-600 dark:text-zinc-300',
    icon: CircleDollarSign
  },
  phone: {
    className: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    icon: Smartphone
  },
  rent: {
    className: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
    icon: House
  },
  shopping: {
    className: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-400',
    icon: ShoppingBag
  },
  subscriptions: {
    className: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
    icon: Clapperboard
  },
  transfer: {
    className: 'bg-teal-500/12 text-teal-600 dark:text-teal-400',
    icon: ArrowLeftRight
  },
  transport: {
    className: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    icon: Car
  },
  utilities: {
    className: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400',
    icon: Zap
  }
}

export function CategoryIcon({
  category,
  className
}: {
  category: string
  className?: string
}) {
  const { className: tone, icon: Icon } = ICONS[category] ?? ICONS.other
  return (
    <span
      aria-hidden
      className={cn(
        'flex items-center justify-center rounded-xl',
        tone,
        className
      )}
    >
      <Icon className="size-5" />
    </span>
  )
}
