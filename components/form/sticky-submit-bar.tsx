'use client'

import { useFormContext } from './form'
import { SubmitButton } from './submit-button-field'

/** Primary action pinned to the bottom, above the keyboard and safe area. */
export const StickySubmitBar = ({
  label,
  requireTouched
}: {
  label: string
  requireTouched?: boolean
}) => {
  useFormContext()
  return (
    <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur">
      <SubmitButton
        className="h-12 w-full text-base"
        requireTouched={requireTouched}
      >
        {label}
      </SubmitButton>
    </div>
  )
}
