import { cn } from '@/utils'

/**
 * Phone-width column. On ≥ 768px it looks like a device preview: centered,
 * rounded, soft shadow. No separate desktop layout in the POC.
 */
export function PhoneFrame({
  children,
  className
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        'relative isolate mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-background',
        'md:my-[max(16px,calc((100dvh-900px)/2))] md:h-[min(900px,calc(100dvh-32px))] md:rounded-[2.25rem] md:border md:shadow-2xl',
        className
      )}
    >
      {children}
    </div>
  )
}
