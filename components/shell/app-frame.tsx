import { cn } from '@/utils'

/**
 * Root container of the app shell. Mobile (< lg): full-screen column, like a
 * native app. Desktop (≥ lg): full-width row → sidebar + content.
 */
export function AppFrame({
  children,
  className
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        'relative isolate flex h-dvh w-full flex-col overflow-hidden bg-background lg:flex-row',
        className
      )}
    >
      {children}
    </div>
  )
}
