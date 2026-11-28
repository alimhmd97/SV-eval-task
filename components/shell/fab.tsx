'use client'

import { Plus } from 'lucide-react'

import { cn } from '@/utils'

export function Fab({
  className,
  label,
  onClick
}: {
  className?: string
  label: string
  onClick: () => void
}) {
  return (
    <button
      aria-label={label}
      className={cn(
        'absolute end-4 bottom-4 z-20 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-black/20 transition hover:bg-primary/90 active:scale-95 lg:end-8 lg:bottom-8',
        className
      )}
      onClick={onClick}
      type="button"
    >
      <Plus className="size-7" />
    </button>
  )
}
