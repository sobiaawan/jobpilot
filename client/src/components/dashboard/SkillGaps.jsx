import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.js'
import { startWithCapital } from '../../lib/format.js'
import { Dots } from '../ResumeLine.jsx'
import { JobLink } from './JobLink.jsx'

function describeNeed({ jobCount, mustHaveCount }) {
  if (mustHaveCount === 0) return 'Always a nice-to-have'
  if (mustHaveCount === jobCount) return 'Always a must-have'
  return `A must-have in ${mustHaveCount}`
}

// The more jobs ask for the skill, the longer its dotted line
function SkillGap({ gap, allJobs }) {
  return (
    <li className="border-b border-line py-3.5">
      <p className="flex items-baseline justify-between gap-4">
        <span className="min-w-0 leading-snug font-semibold wrap-anywhere">
          {startWithCapital(gap.name)}
        </span>
        <span className="shrink-0 text-small font-semibold">
          {gap.jobCount} of {allJobs} jobs
        </span>
      </p>
      <div
        aria-hidden="true"
        className="my-2 flex min-w-3"
        style={{ width: `${(gap.jobCount / allJobs) * 100}%` }}
      >
        <Dots />
      </div>
      <p className="text-small text-muted">{describeNeed(gap)}</p>
    </li>
  )
}

// What to do after learning one of the skills. The demo keeps its made-up resume.
function ResumeLink() {
  const { user } = useAuth()
  const { to, text } = user.isDemo
    ? { to: '/register', text: 'Create your account to use your own resume' }
    : { to: '/resume', text: 'Learned one? Upload your new resume' }

  return (
    <Link to={to} className="inline-flex min-h-11 items-center text-link">
      {text}
    </Link>
  )
}

// The skills that are missing most often. Without a clear one, the newest job has tips.
export function SkillGaps({ text, gaps, allJobs, newestJob }) {
  return (
    <>
      <p className="mt-2.5 mb-5 text-pretty">{text}</p>
      {gaps.length > 0 ? (
        <>
          <ol className="mb-2.5 border-t-2 border-ink">
            {gaps.map((gap) => (
              <SkillGap key={gap.name} gap={gap} allJobs={allJobs} />
            ))}
          </ol>
          <ResumeLink />
        </>
      ) : (
        <div className="border-t-2 border-ink pt-3.5">
          <p>Your newest job has its own tips:</p>
          <JobLink job={newestJob} />
        </div>
      )}
    </>
  )
}
