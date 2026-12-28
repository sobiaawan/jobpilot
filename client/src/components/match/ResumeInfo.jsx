import { Link } from 'react-router-dom'
import { formatDate } from '../../lib/format.js'

const privacyLinks = [
  { company: 'Google', url: 'https://ai.google.dev/gemini-api/terms' },
  { company: 'Groq', url: 'https://console.groq.com/docs/your-data' },
]

// Which resume we compare with the job, and what the two AIs get to see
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
        job post to an AI, Google Gemini. If Gemini can't answer, it sends them to a second AI, Groq.
      </p>
      <div className="mt-2">
        {privacyLinks.map(({ company, url }) => (
          <a
            key={company}
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center text-small text-link"
          >
            What {company} does with this text
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </div>
    </>
  )
}
