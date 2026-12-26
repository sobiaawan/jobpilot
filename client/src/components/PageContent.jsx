import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// The part of the page below the header
export function PageContent({ children }) {
  const ref = useRef(null)
  const { key, hash } = useLocation()
  const navigationType = useNavigationType()

  // A link opens the next page at its top. A link such as "#tips" jumps to that part of the page.
  // The keyboard continues at the same place. For Back and Forward ("POP"), the browser finds the
  // old position by itself.
  useEffect(() => {
    if (navigationType === 'POP') return
    const part = hash && document.getElementById(hash.slice(1))
    if (part) part.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
    const start = part || ref.current
    start.focus({ preventScroll: true })
  }, [key, hash, navigationType])

  return (
    <main ref={ref} id="content" tabIndex={-1} className="page pt-12 pb-24 md:pt-15">
      {children}
    </main>
  )
}
