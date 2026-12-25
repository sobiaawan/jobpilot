import { Link } from 'react-router-dom'
import { formatDate } from '../../lib/format.js'

// Which resume we compare with the job, and what the AI gets to see
export function ResumeInfo({ resume }) {
  return (
    <>
      <h2 className="column-title">Your resume</h2>
      <p className="mt-5 font-semibold wrap-anywhere">{resume.fileName}</p>
      <p className="text-small text-muted">Uploaded {formatDate(resume.updatedAt)}</p>
      <Link to="/resume" className="inline-flex min-h-11 items-center text-link">
        Replace resume
      </Link>
      <p className="mt-5 border-t border-line pt-5 text-small text-pretty text-muted">
        JobPilot removes your name, email, phone number and links. Then it sends your resume and this
        job post to Google Gemini, the AI that compares them.
      </p>
    </>
  )
}
