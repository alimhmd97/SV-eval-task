import { ListSkeleton } from '@/components/list/list-skeleton'
import { Skeleton } from '@/components/ui/skeleton'

/** Inside the shell: the tab bar stays, the screen shows skeletons. */
export default function AppLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-14 items-center px-4 pt-[env(safe-area-inset-top)]">
        <Skeleton className="h-6 w-32" />
      </div>
      <div className="px-4 pt-2 pb-2">
        <Skeleton className="h-32 w-full rounded-3xl" />
      </div>
      <ListSkeleton count={4} />
    </div>
  )
}
