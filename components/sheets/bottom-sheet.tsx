'use client'

import { cn } from '@/utils'

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle
} from '@/components/ui/drawer'

type Props = {
  className?: string
  description?: React.ReactNode
  onOpenChange: (open: boolean) => void
  open: boolean
  title: React.ReactNode
}

/**
 * The app's only "dialog": a vaul bottom sheet with a drag handle. Cancel is
 * drag-down or tapping the backdrop. Content scrolls inside the sheet.
 */
export function BottomSheet({
  children,
  className,
  description,
  onOpenChange,
  open,
  title
}: React.PropsWithChildren<Props>) {
  return (
    <Drawer onOpenChange={onOpenChange} open={open}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          {description ? (
            <DrawerDescription>{description}</DrawerDescription>
          ) : (
            <DrawerDescription className="sr-only">{title}</DrawerDescription>
          )}
        </DrawerHeader>
        <div
          className={cn(
            'min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(16px+env(safe-area-inset-bottom))]',
            className
          )}
        >
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
