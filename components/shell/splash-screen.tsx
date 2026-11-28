import { Skeleton } from '@/components/ui/skeleton'

import { AppLogo } from './app-logo'
import { PhoneFrame } from './phone-frame'

/** Static shell shown while the locale and data stream in. */
export function SplashScreen() {
  return (
    <PhoneFrame>
      <div className="flex h-14 items-center gap-3 px-4 pt-[env(safe-area-inset-top)]">
        <AppLogo className="size-8" />
        <Skeleton className="h-5 w-28" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-28 w-full rounded-3xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
      <div className="flex h-16 items-center justify-around border-t pb-[env(safe-area-inset-bottom)]">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton className="size-6 rounded-lg" key={i} />
        ))}
      </div>
    </PhoneFrame>
  )
}
