import { useEffect } from 'react'

// Shows the name of the page in the browser tab
export function useTabTitle(title) {
  useEffect(() => {
    document.title = `${title} | JobPilot`
  }, [title])
}
