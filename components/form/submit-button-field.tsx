'use client'

import { LoaderCircle } from 'lucide-react'

import { cn } from '@/utils'

import { Button } from '@/components/ui/button'

import { useFormContext } from './form'

type Props = React.PropsWithChildren<{
  className?: string
  /** Edit forms stay disabled until something changes. */
  requireTouched?: boolean
}>

/** Disabled until touched, spinner while submitting, scrolls to the first error. */
export const SubmitButton = ({
  children,
  className,
  requireTouched = true
}: Props) => {
  const form = useFormContext()

  return (
    <form.Subscribe
      selector={(s) => [s.isSubmitting, s.isTouched, s.canSubmit] as const}
    >
      {([isSubmitting, isTouched, canSubmit]) => (
        <Button
          className={cn(className)}
          disabled={
            isSubmitting || (requireTouched && !isTouched) || !canSubmit
          }
          onClick={async (e) => {
            const root = e.currentTarget.closest('form')
            await form.handleSubmit()
            root
              ?.querySelector('[data-invalid]')
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }}
          type="button"
        >
          {isSubmitting && <LoaderCircle className="animate-spin" />}
          {children}
        </Button>
      )}
    </form.Subscribe>
  )
}
