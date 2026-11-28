'use client'

import { Drawer as DrawerPrimitive } from 'vaul'

import { cn } from '@/utils'

function Drawer(props: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />
}

function DrawerTrigger(
  props: React.ComponentProps<typeof DrawerPrimitive.Trigger>
) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerClose(
  props: React.ComponentProps<typeof DrawerPrimitive.Close>
) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      className={cn('fixed inset-0 z-50 bg-black/45', className)}
      data-slot="drawer-overlay"
      {...props}
    />
  )
}

/** Must match the Root's `direction`: bottom sheet on mobile, side panel on desktop. */
type DrawerSide = 'bottom' | 'left' | 'right'

const SIDE_CLASSES: Record<DrawerSide, string> = {
  bottom:
    'inset-x-0 bottom-0 mx-auto max-h-[92dvh] w-full max-w-[430px] rounded-t-3xl border-t',
  left: 'inset-y-0 left-0 h-dvh w-[440px] max-w-[90vw] border-e pt-3',
  right: 'inset-y-0 right-0 h-dvh w-[440px] max-w-[90vw] border-s pt-3'
}

function DrawerContent({
  children,
  className,
  side = 'bottom',
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content> & {
  side?: DrawerSide
}) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerOverlay />
      <DrawerPrimitive.Content
        className={cn(
          'fixed z-50 flex flex-col bg-background outline-none',
          SIDE_CLASSES[side],
          className
        )}
        data-slot="drawer-content"
        {...props}
      >
        {side === 'bottom' && (
          <div
            aria-hidden
            className="mx-auto mt-2.5 mb-1 h-1.5 w-11 shrink-0 rounded-full bg-muted-foreground/30"
          />
        )}
        {children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('flex flex-col gap-1 px-4 pt-2 pb-3 text-start', className)}
      data-slot="drawer-header"
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      className={cn('text-lg font-semibold', className)}
      data-slot="drawer-title"
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      className={cn('text-sm text-muted-foreground', className)}
      data-slot="drawer-description"
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerOverlay,
  DrawerTitle,
  DrawerTrigger
}
