'use client'

import { Label as LabelPrimitive } from 'radix-ui'

import { cn } from '@/utils'

function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      className={cn(
        'flex items-center gap-1 text-sm leading-none font-medium select-none',
        className
      )}
      data-slot="label"
      {...props}
    />
  )
}

export { Label }
