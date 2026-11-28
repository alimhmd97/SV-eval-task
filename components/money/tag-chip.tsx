'use client'

import { Check, Eye, Scissors } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { TagAction, TagCost, TagNeed } from '@/types/enums'

import { cn } from '@/utils'

type Props =
  | { kind: 'action'; value: TagAction }
  | { kind: 'cost'; value: TagCost }
  | { kind: 'need'; value: TagNeed }

const TONES: Record<string, string> = {
  'action.cut': 'bg-danger/12 text-danger',
  'action.keep': 'bg-success/12 text-success',
  'action.review': 'bg-warning/15 text-amber-700 dark:text-warning',
  'cost.expensive': 'bg-danger/8 text-foreground',
  'cost.medium': 'bg-muted text-foreground',
  'cost.normal': 'bg-muted text-muted-foreground',
  'need.optional': 'bg-muted text-muted-foreground',
  'need.urgent': 'bg-muted text-foreground'
}

const ACTION_ICONS = { cut: Scissors, keep: Check, review: Eye }

/** Never color alone: every chip shows the word. */
export function TagChip(props: Props) {
  const t = useTranslations('tags')
  const Icon = props.kind === 'action' ? ACTION_ICONS[props.value] : null
  const label =
    props.kind === 'action'
      ? t(`action.${props.value}`)
      : props.kind === 'cost'
        ? t(`cost.${props.value}`)
        : t(`need.${props.value}`)

  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[12px] font-medium',
        TONES[`${props.kind}.${props.value}`]
      )}
    >
      {Icon && <Icon className="size-3.5" />}
      {label}
    </span>
  )
}
