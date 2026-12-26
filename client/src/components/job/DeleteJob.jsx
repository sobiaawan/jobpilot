import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, getErrorMessage } from '../../api/client.js'
import { ConfirmDialog } from '../ConfirmDialog.jsx'
import { Notice } from '../Notice.jsx'

export function DeleteJob({ job }) {
  const [isAsking, setIsAsking] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const navigate = useNavigate()
  const name = `${job.jobTitle} at ${job.company}`

  function handleAsk() {
    setErrorMessage('')
    setIsAsking(true)
  }

  async function handleDelete() {
    setErrorMessage('')
    setIsDeleting(true)
    try {
      await api.delete(`/applications/${job.id}`)
      navigate('/jobs', { state: { deletedJob: name } })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      setIsDeleting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleAsk}
        className="min-h-11 font-semibold text-error underline underline-offset-4"
      >
        Delete this job
      </button>
      {isAsking && (
        <ConfirmDialog
          title="Delete this job?"
          yes={isDeleting ? 'Deleting...' : 'Delete job'}
          no="Keep it"
          isBusy={isDeleting}
          onYes={handleDelete}
          onNo={() => setIsAsking(false)}
        >
          <p>
            <strong className="font-semibold">{name}</strong> will be gone, with its score, proof,
            tips and your notes. You can&apos;t get it back.
          </p>
          {errorMessage && <Notice message={errorMessage} />}
        </ConfirmDialog>
      )}
    </>
  )
}
