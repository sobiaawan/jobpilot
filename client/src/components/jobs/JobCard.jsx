import { Link } from 'react-router-dom'
import { formatShortDate } from '../../lib/format.js'
import { PointsBar } from '../PointsBar.jsx'
import { MoveMenu } from './MoveMenu.jsx'

function getDateText({ status, createdAt, appliedAt }) {
  if (status === 'SAVED') return `Saved ${formatShortDate(createdAt)}`
  return appliedAt ? `Applied ${formatShortDate(appliedAt)}` : ''
}

// One job on the board. The longer the stroke, the more of the job your resume proves.
export function JobCard({ job, hasFocus = false, onMove }) {
  return (
    <div className="pt-4 pb-1.5">
      <Link
        to={`/jobs/${job.id}`}
        draggable={false}
        className="block wrap-anywhere hover:text-focus hover:underline hover:underline-offset-4"
      >
        <span className="block leading-snug font-semibold">{job.jobTitle}</span>
        <span className="block text-small text-muted">{job.company}</span>
      </Link>
      <div className="mt-2 flex items-center gap-2.5">
        <span className="min-w-7 text-[1.375rem] leading-none font-bold tracking-[-0.03em]">
          <span className="sr-only">Score </span>
          {job.matchScore}
        </span>
        <PointsBar points={job.matchScore} className="h-5 flex-1" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <span className="text-small text-muted">{getDateText(job)}</span>
        <MoveMenu job={job} hasFocus={hasFocus} onMove={onMove} />
      </div>
    </div>
  )
}
