import { cn } from '@/utils'

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse rounded-xl bg-muted', className)}
      data-slot="skeleton"
      {...props}
    />
  )
}

export { Skeleton }
