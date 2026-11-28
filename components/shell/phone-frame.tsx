import { cn } from '@/utils'

/**
 * Phone-width column for full-screen flows outside the app shell
 * (onboarding). On ≥ 768px it becomes a centered card on a neutral page.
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
