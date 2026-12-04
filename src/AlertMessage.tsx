import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

// A page-level failure message. It carries the shared `.alert` styling (a non-colour
// cue, not colour alone) and moves focus to itself on mount so keyboard and
// screen-reader users notice it (RVW-029, RVW-031).
export default function AlertMessage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    ref.current?.focus()
  }, [])

  return (
    <p className="alert" role="alert" tabIndex={-1} ref={ref}>
      <span aria-hidden="true">⚠ </span>
      {children}
    </p>
  )
}
