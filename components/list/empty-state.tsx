import { cn } from '@/utils'

export function EmptyState({
  action,
  className,
  icon,
  text
}: {
  action?: React.ReactNode
  className?: string
  icon: React.ReactNode
  text: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-4 px-8 py-14 text-center',
        className
      )}
    >
      <div className="flex size-16 items-center justify-center rounded-3xl bg-accent text-accent-foreground [&_svg]:size-8">
        {icon}
      </div>
      <p className="text-[15px] text-muted-foreground">{text}</p>
      {action}
    </div>
  )
}
