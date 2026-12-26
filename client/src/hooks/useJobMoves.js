import { useRef, useState } from 'react'
import { api, getErrorMessage } from '../api/client.js'
import { getToday } from '../lib/format.js'
import { getStatusName } from '../lib/jobs.js'

const TIMEOUT = 30_000 // ms

// Moves jobs between the columns. A move shows at once, before the server has saved it.
// If it can't be saved, we forget the move, and the job is back in its old column.
export function useJobMoves({ savedJobs, onSaved, onFailed, onMessage }) {
  const [unsavedMoves, setUnsavedMoves] = useState([])
  const lastSave = useRef(Promise.resolve())

  const jobs = savedJobs.map((job) => {
    const move = unsavedMoves.findLast(({ id }) => id === job.id)
    return move ? { ...job, status: move.status } : job
  })

  // Saves one move after the other, so the last one also reaches the server last
  function save({ id, status }) {
    const change = { status, today: getToday() }
    const saving = lastSave.current.then(() =>
      api.patch(`/applications/${id}`, change, { timeout: TIMEOUT }),
    )
    lastSave.current = saving.catch(() => {}) // the next move must not wait for a failed one
    return saving
  }

  async function moveJob(job, status) {
    if (status === job.status) return
    const move = { id: job.id, status }
    setUnsavedMoves((moves) => [...moves, move])

    try {
      const response = await save(move)
      onSaved(response.data.application)
      onMessage({ text: `${job.jobTitle} moved to ${getStatusName(status)}.` })
    } catch (error) {
      onFailed()
      onMessage({ isError: true, text: `${job.jobTitle} wasn't moved. ${getErrorMessage(error)}` })
    } finally {
      setUnsavedMoves((moves) => moves.filter((other) => other !== move))
    }
  }

  return { jobs, moveJob }
}
