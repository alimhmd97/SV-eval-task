import { cn } from '@/utils'

export type ProgressTone = 'careful' | 'good' | 'neutral' | 'over'

const TONES: Record<ProgressTone, string> = {
  careful: 'bg-warning',
  good: 'bg-success',
  neutral: 'bg-primary',
  over: 'bg-danger'
}

/** Accessible progress bar; `value` is a percentage (clamped to 0–100). */
export function ProgressBar({
  className,
  label,
  marker,
  tone = 'neutral',
  value
}: {
  className?: string
  label: string
  /** Optional marker (e.g. "today" position in the month), percentage. */
  marker?: number
  tone?: ProgressTone
  value: number
}) {
  const width = Math.max(0, Math.min(100, value))

  return (
    <div
      aria-label={label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(value)}
      className={cn(
        'relative h-3 w-full overflow-hidden rounded-full bg-muted',
        className
      )}
      role="progressbar"
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-500',
          TONES[tone]
        )}
        style={{ width: `${width}%` }}
      />
      {marker !== undefined && (
        <span
          aria-hidden
          className="absolute inset-y-0 w-0.5 bg-foreground/50"
          style={{ insetInlineStart: `${Math.max(0, Math.min(100, marker))}%` }}
        />
      )}
    </div>
  )
}
