import {
  Bell,
  Bot,
  CalendarClock,
  ChartColumn,
  Gauge,
  Lightbulb,
  PiggyBank,
  ReceiptText,
  Repeat,
  TriangleAlert,
  Zap
} from 'lucide-react'

import {
  type NotificationIcon as IconName,
  isNotificationType,
  NOTIFICATION_CATALOG
} from '@/lib/notifications/catalog'

import { cn } from '@/utils'

const ICONS: Record<IconName, typeof Bell> = {
  alert: TriangleAlert,
  bill: CalendarClock,
  bot: Bot,
  chart: ChartColumn,
  gauge: Gauge,
  goal: PiggyBank,
  receipt: ReceiptText,
  repeat: Repeat,
  tip: Lightbulb,
  zap: Zap
}

export function NotificationIcon({
  className,
  type
}: {
  className?: string
  type: string
}) {
  const Icon = isNotificationType(type)
    ? ICONS[NOTIFICATION_CATALOG[type].icon]
    : Bell
  return (
    <span
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground',
        className
      )}
    >
      <Icon className="size-5" />
    </span>
  )
}
