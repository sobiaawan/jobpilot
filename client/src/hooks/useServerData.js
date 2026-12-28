import { useEffect, useState } from 'react'
import { api, getErrorMessage } from '../api/client.js'

async function fetchAll(paths) {
  const replies = await Promise.all(paths.map((path) => api.get(path)))
  return Object.assign({}, ...replies.map(({ data }) => data))
}

// Loads what a page needs when it opens, such as useServerData('/resume', '/matches/usage').
// A path can also be false, to leave it out.
// "status" is loading, ready, failed, or missing if the server doesn't have it.
export function useServerData(...paths) {
  const [result, setResult] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(1)
  const allPaths = paths.filter(Boolean).join(' ')

  useEffect(() => {
    // A late reply must not change anything after the user left the page
    let isCurrent = true

    async function load() {
      try {
        const data = await fetchAll(allPaths.split(' '))
        if (isCurrent) setResult({ status: 'ready', data })
      } catch (error) {
        if (!isCurrent) return
        const status = error.response?.status === 404 ? 'missing' : 'failed'
        const failed = { status, errorMessage: getErrorMessage(error) }
        setResult((current) => (current.status === 'ready' ? current : failed))
      }
    }

    load()

    return () => {
      isCurrent = false
    }
  }, [allPaths, attempt])

  // Loads everything again. Data that is already on the page stays until the new data is here.
  function reload() {
    setResult((current) => (current.status === 'ready' ? current : { status: 'loading' }))
    setAttempt((current) => current + 1)
  }

  // Changes what the page shows, such as updateData((data) => ({ ...data, resume }))
  function updateData(change) {
    setResult((current) => ({ status: 'ready', data: change(current.data) }))
  }

  return { ...result, reload, updateData }
}
