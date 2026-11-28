import { CardSkeleton } from '@/components/list/list-skeleton'
import { Skeleton } from '@/components/ui/skeleton'

export function HomeSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-4 px-4 pt-1">
      <Skeleton className="h-40 w-full rounded-3xl" />
      <Skeleton className="h-32 w-full rounded-3xl" />
      <Skeleton className="h-24 w-full rounded-3xl" />
      <Skeleton className="h-5 w-36" />
      <CardSkeleton chips={false} />
      <CardSkeleton chips={false} />
    </div>
  )
}
