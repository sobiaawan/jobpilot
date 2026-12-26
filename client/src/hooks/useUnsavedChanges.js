import { useEffect } from 'react'
import { useBlocker } from 'react-router-dom'

// Stops the user from losing changes that aren't saved yet.
// Inside the app, "blocker.state" becomes "blocked" and we ask with our own question. When the
// user closes or reloads the browser tab, only the browser itself can ask.
export function useUnsavedChanges(hasChanges) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    const leavesPage = currentLocation.pathname !== nextLocation.pathname
    return hasChanges && leavesPage && !nextLocation.state?.deletedJob
  })

  useEffect(() => {
    if (!hasChanges) return
    const askFirst = (event) => event.preventDefault()
    window.addEventListener('beforeunload', askFirst)
    return () => window.removeEventListener('beforeunload', askFirst)
  }, [hasChanges])

  return blocker
}
