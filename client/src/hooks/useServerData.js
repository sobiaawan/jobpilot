import { useEffect, useState } from 'react'
import { api, getErrorMessage } from '../api/client.js'

async function fetchAll(paths) {
  const replies = await Promise.all(paths.map((path) => api.get(path)))
  return Object.assign({}, ...replies.map(({ data }) => data))
}

// Loads what a page needs when it opens. "status" is loading, ready or failed.
// "paths" must be a list from outside the component, so it stays the same.
export function useServerData(paths) {
  const [result, setResult] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(1)

  useEffect(() => {
    // A late reply must not change anything after the user left the page
    let isCurrent = true

    async function load() {
      try {
        const data = await fetchAll(paths)
        if (isCurrent) setResult({ status: 'ready', data })
      } catch (error) {
        if (!isCurrent) return
        const failed = { status: 'failed', errorMessage: getErrorMessage(error) }
        setResult((current) => (current.status === 'ready' ? current : failed))
      }
    }

    load()

    return () => {
      isCurrent = false
    }
  }, [paths, attempt])

  // Loads everything again. Data that is already on the page stays until the new data is here.
  function reload() {
    setResult((current) => (current.status === 'ready' ? current : { status: 'loading' }))
    setAttempt((current) => current + 1)
  }

  const setData = (data) => setResult({ status: 'ready', data })

  return { ...result, reload, setData }
}
