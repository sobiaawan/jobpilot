import { Link } from 'react-router-dom'
import { formatDate } from '../../lib/format.js'
import { AiPrivacy } from './AiPrivacy.jsx'

// Which resume we compare with the job
export function ResumeInfo({ resume }) {
  return (
    <>
      <h2 className="column-title">Your resume</h2>
      <p className="mt-5 font-semibold wrap-anywhere">{resume.fileName}</p>
      <p className="text-small text-muted">Uploaded {formatDate(resume.updatedAt)}</p>
      <Link to="/resume" className="inline-flex min-h-11 items-center text-link">
        Replace resume
      </Link>
      <AiPrivacy className="mt-5 max-md:hidden" />
    </>
  )
}
