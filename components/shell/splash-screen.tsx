import { Skeleton } from '@/components/ui/skeleton'

import { AppFrame } from './app-frame'
import { AppLogo } from './app-logo'

/** Static shell shown while the locale and data stream in (same layout as AppShell). */
export function SplashScreen() {
  return (
    <AppFrame>
      <div className="hidden w-64 shrink-0 flex-col gap-3 border-e bg-muted/40 px-6 py-5 lg:flex">
        <AppLogo className="mb-4 size-8" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton className="h-8 w-full rounded-xl" key={i} />
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center gap-3 px-4 pt-[env(safe-area-inset-top)] lg:px-6">
          <AppLogo className="size-8 lg:hidden" />
          <Skeleton className="h-5 w-28" />
        </div>
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 p-4 lg:px-6">
          <Skeleton className="h-36 w-full rounded-3xl" />
          <Skeleton className="h-28 w-full rounded-3xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
        <div className="flex h-16 items-center justify-around border-t pb-[env(safe-area-inset-bottom)] lg:hidden">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton className="size-6 rounded-lg" key={i} />
          ))}
        </div>
      </div>
    </AppFrame>
  )
}
