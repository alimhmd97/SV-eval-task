import { cn } from '@/utils'

export function AppLogo({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={cn('text-primary', className)}
      fill="none"
      viewBox="0 0 32 32"
    >
      <rect fill="currentColor" height="32" rx="9" width="32" />
      <path
        d="M10 22V10h11M10 16h8"
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <circle cx="22.5" cy="21.5" fill="white" r="2.5" />
    </svg>
  )
}
