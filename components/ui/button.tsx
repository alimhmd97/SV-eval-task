import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'

import { cn } from '@/utils'

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold whitespace-nowrap transition outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    defaultVariants: { size: 'default', variant: 'default' },
    variants: {
      size: {
        default: 'h-11 px-5',
        icon: 'size-11',
        lg: 'h-12 px-6 text-base',
        sm: 'h-9 rounded-lg px-3 text-sm'
      },
      variant: {
        default: 'bg-primary text-primary-foreground active:bg-primary/90',
        destructive: 'bg-destructive text-white active:bg-destructive/90',
        ghost: 'active:bg-muted',
        outline: 'border bg-card active:bg-muted',
        secondary: 'bg-secondary text-secondary-foreground active:bg-muted'
      }
    }
  }
)

function Button({
  asChild = false,
  className,
  size,
  variant,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button'
  return (
    <Comp
      className={cn(buttonVariants({ className, size, variant }))}
      data-slot="button"
      {...props}
    />
  )
}

export { Button, buttonVariants }
