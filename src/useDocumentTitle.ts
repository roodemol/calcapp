import { useEffect } from 'react'

// Keep the browser tab title in step with the current screen, so it never goes stale
// after navigating away from a special page (RVW-028).
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title
  }, [title])
}
