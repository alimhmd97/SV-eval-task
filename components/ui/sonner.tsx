'use client'

import { useTheme } from 'next-themes'
import { Toaster as Sonner, type ToasterProps } from 'sonner'

function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme()
  return (
    <Sonner
      className="toaster group"
      style={
        {
          '--border-radius': '1rem',
          '--normal-bg': 'var(--popover)',
          '--normal-border': 'var(--border)',
          '--normal-text': 'var(--popover-foreground)'
        } as React.CSSProperties
      }
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      {...props}
    />
  )
}

export { Toaster }
