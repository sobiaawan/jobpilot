import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// The part of the page below the header
export function PageContent({ children }) {
  const ref = useRef(null)
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  // A link opens the next page at its top, and the keyboard continues there.
  // For Back and Forward ("POP"), the browser finds the old position by itself.
  useEffect(() => {
    if (navigationType === 'POP') return
    window.scrollTo({ top: 0, behavior: 'instant' })
    ref.current.focus({ preventScroll: true })
  }, [pathname, navigationType])

  return (
    <main ref={ref} id="content" tabIndex={-1} className="page pt-12 pb-24 md:pt-15">
      {children}
    </main>
  )
}
