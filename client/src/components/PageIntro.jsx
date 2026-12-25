import { useEffect } from 'react'

// The big title at the top of a page, with one or two sentences below it.
// "tabTitle" is the name in the browser tab.
export function PageIntro({ title, tabTitle = title, children }) {
  useEffect(() => {
    document.title = `${tabTitle} | JobPilot`
  }, [tabTitle])

  return (
    <>
      <h1 className="max-w-[20em] text-title text-balance wrap-break-word">{title}</h1>
      {children && <p className="mt-4 max-w-[36em] text-lead text-pretty">{children}</p>}
    </>
  )
}
