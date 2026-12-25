import { useEffect, useState } from 'react'
import { api, getErrorMessage } from '../api/client.js'
import { ResumeUploadButton } from '../components/ResumeUploadButton.jsx'

async function fetchResume() {
  const response = await api.get('/resume')
  return response.data.resume
}

async function uploadResume(file) {
  const formData = new FormData()
  formData.append('resume', file)
  const response = await api.put('/resume', formData)
  return response.data.resume
}

function ResumePreview({ resume }) {
  const uploadDate = new Date(resume.updatedAt).toLocaleDateString()

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="font-semibold break-words text-slate-900">
          {resume.fileName}
        </h2>
        <p className="text-sm text-slate-600">Uploaded on {uploadDate}</p>
      </div>
      <div
        tabIndex={0}
        role="region"
        aria-label="Resume text"
        className="max-h-[32rem] overflow-y-auto px-5 py-4 text-sm leading-6 break-words whitespace-pre-wrap text-slate-800"
      >
        {resume.text}
      </div>
    </section>
  )
}

export function ResumePage() {
  const [resume, setResume] = useState(null)
  const [status, setStatus] = useState('loading') // loading, ready or failed
  const [loadAttempt, setLoadAttempt] = useState(1)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Runs when the page opens, and again when "Try again" is clicked
  useEffect(() => {
    let isCurrent = true

    async function loadResume() {
      try {
        const savedResume = await fetchResume()
        if (!isCurrent) return
        setResume(savedResume)
        setStatus('ready')
      } catch (error) {
        if (!isCurrent) return
        setErrorMessage(getErrorMessage(error))
        setStatus('failed')
      }
    }

    loadResume()

    return () => {
      isCurrent = false
    }
  }, [loadAttempt])

  function handleTryAgain() {
    setErrorMessage('')
    setStatus('loading')
    setLoadAttempt(loadAttempt + 1)
  }

  async function handleFileChosen(file) {
    setErrorMessage('')
    setIsUploading(true)

    try {
      setResume(await uploadResume(file))
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <>
      <h1 className="text-3xl font-bold text-slate-900">Your resume</h1>
      <p className="mt-2 mb-6 text-slate-600">
        Upload a PDF (up to 5 MB and 20 pages). JobPilot saves its text, not the
        file itself.
      </p>

      {status === 'loading' && <p className="text-slate-600">Loading...</p>}

      {status === 'failed' && (
        <button
          type="button"
          onClick={handleTryAgain}
          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-5 py-2 font-medium text-slate-700 hover:bg-slate-100"
        >
          Try again
        </button>
      )}

      {status === 'ready' && (
        <ResumeUploadButton
          label={resume ? 'Replace resume' : 'Upload resume'}
          isUploading={isUploading}
          onFileChosen={handleFileChosen}
        />
      )}

      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {resume && <ResumePreview resume={resume} />}
    </>
  )
}
