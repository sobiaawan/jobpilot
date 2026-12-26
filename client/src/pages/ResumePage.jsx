import { useState } from 'react'
import { api, getErrorMessage } from '../api/client.js'
import { LoadError } from '../components/LoadError.jsx'
import { Notice } from '../components/Notice.jsx'
import { PageOutline } from '../components/Outline.jsx'
import { PageIntro } from '../components/PageIntro.jsx'
import { ResumeUploadButton } from '../components/ResumeUploadButton.jsx'
import { useServerData } from '../hooks/useServerData.js'
import { formatDate } from '../lib/format.js'

async function sendFile(file) {
  const formData = new FormData()
  formData.append('resume', file)
  const response = await api.put('/resume', formData)
  return response.data
}

function ResumeText({ text }) {
  return (
    <section>
      <h2 className="column-title">What JobPilot reads</h2>
      <div
        tabIndex={0}
        role="region"
        aria-label="Text of your resume"
        className="max-h-[34rem] overflow-y-auto border-b border-line py-5 pr-4 font-resume text-small leading-[1.7] wrap-break-word whitespace-pre-wrap"
      >
        {text}
      </div>
    </section>
  )
}

export function ResumePage() {
  const { status, data, errorMessage, reload, updateData } = useServerData('/resume')
  const [isUploading, setIsUploading] = useState(false)
  const [notice, setNotice] = useState(null) // what happened to the last upload

  async function handleFileChosen(file) {
    setNotice(null)
    setIsUploading(true)

    try {
      const savedResume = await sendFile(file)
      updateData(() => savedResume)
      setNotice({
        kind: 'success',
        message: 'Your resume is saved. JobPilot uses it for the next job you check.',
      })
    } catch (error) {
      setNotice({ kind: 'error', message: getErrorMessage(error) })
    } finally {
      setIsUploading(false)
    }
  }

  if (status === 'loading') return <PageOutline />
  if (status === 'failed') {
    return (
      <>
        <PageIntro title="Your resume" />
        <LoadError message={errorMessage} onRetry={reload} />
      </>
    )
  }

  const { resume } = data
  const upload = (
    <div className="space-y-5">
      <ResumeUploadButton
        label={resume ? 'Replace resume' : 'Upload your resume'}
        isUploading={isUploading}
        onFileChosen={handleFileChosen}
      />
      {notice && <Notice {...notice} />}
      <p className="max-w-[34em] text-small text-pretty text-muted">
        A PDF, up to 5 MB and 20 pages. JobPilot saves its text, not the file itself.
      </p>
    </div>
  )

  if (!resume) {
    return (
      <>
        <PageIntro title="Add your resume" tabTitle="Your resume">
          JobPilot searches it for proof of the skills a job asks for, line by line.
        </PageIntro>
        <div className="mt-8 max-w-2xl">{upload}</div>
      </>
    )
  }

  return (
    <>
      <PageIntro title="Your resume">
        JobPilot looks for proof in this text. Check that nothing important is missing.
      </PageIntro>
      <div className="main-and-aside mt-11">
        <section className="md:order-last">
          <h2 className="column-title">Your file</h2>
          <p className="mt-5 font-semibold wrap-anywhere">{resume.fileName}</p>
          <p className="mb-5 text-small text-muted">Uploaded {formatDate(resume.updatedAt)}</p>
          {upload}
        </section>
        <ResumeText text={resume.text} />
      </div>
    </>
  )
}
