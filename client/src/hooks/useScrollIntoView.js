import { useEffect, useRef } from 'react'

// When this element appears outside the screen, the page scrolls to it
export function useScrollIntoView(isImportant = true) {
  const ref = useRef(null)

  useEffect(() => {
    if (isImportant) ref.current.scrollIntoView({ block: 'nearest' })
  }, [isImportant])

  return ref
}
