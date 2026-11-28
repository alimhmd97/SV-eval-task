import { Skeleton } from '@/components/ui/skeleton'

/** Skeleton shaped like a transaction card: icon, two lines, chips. */
export function CardSkeleton({ chips = true }: { chips?: boolean }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border bg-card p-4">
      <Skeleton className="size-10 shrink-0 rounded-xl" />
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex justify-between gap-4">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-3 w-36" />
        {chips && (
          <div className="flex gap-1.5 pt-1">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-14 rounded-full" />
          </div>
        )}
      </div>
    </div>
  )
}

export function ListSkeleton({
  chips,
  count = 6
}: {
  chips?: boolean
  count?: number
}) {
  return (
    <div aria-busy className="flex flex-col gap-2 px-4 py-2">
      {Array.from({ length: count }, (_, i) => (
        <CardSkeleton chips={chips} key={i} />
      ))}
    </div>
  )
}
