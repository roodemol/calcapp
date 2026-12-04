import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { useDocumentTitle } from '../useDocumentTitle'

// A fixed, static message: it never interpolates the router error object (LOW-2),
// so no internal detail can leak to the user.
export default function ErrorScreen() {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useDocumentTitle('Oops — CalcApp')

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <main className="app">
      <h1 tabIndex={-1} ref={headingRef}>
        Oops — this page isn&apos;t available
      </h1>
      <p>The page you asked for doesn&apos;t exist, or it failed to load.</p>
      <Link to="/">Back to Dashboard</Link>
    </main>
  )
}
