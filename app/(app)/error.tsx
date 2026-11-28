'use client'

import { ListError } from '@/components/list/list-error'

export default function AppError({
  error,
  reset
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-1 items-center justify-center">
      <ListError message={error.digest} onRetry={reset} />
    </div>
  )
}
