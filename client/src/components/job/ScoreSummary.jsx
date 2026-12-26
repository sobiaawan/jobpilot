import { Link } from 'react-router-dom'

// The big number, and the reason for it in one or two sentences.
// "headingRef" lets the page move the focus here.
export function ScoreSummary({ job, headingRef }) {
  const { jobTitle, company, matchScore, scoreLabel, scoreReason } = job

  return (
    // A wide score, such as 100, gets more than its usual 30%
    <section className="grid grid-cols-1 items-end gap-y-7 md:grid-cols-[minmax(30%,auto)_minmax(0,1fr)]">
      <p aria-hidden="true" className="flex items-baseline text-score md:pr-4">
        {matchScore}
        <span className="ml-3.5 text-lead font-medium tracking-normal whitespace-nowrap text-muted">
          of 100
        </span>
      </p>
      <div>
        <p className="text-lead wrap-break-word text-muted">
          {jobTitle}, {company}
        </p>
        <h1 ref={headingRef} tabIndex={-1} className="mt-1 text-title">
          <span className="sr-only">{matchScore} of 100. </span>
          {scoreLabel}
        </h1>
        <p className="mt-3.5 max-w-[36em] text-lead text-pretty wrap-break-word">{scoreReason}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-6">
          <Link to="#tips" className="inline-flex min-h-11 items-center text-link">
            See what to change
          </Link>
          {/* On a laptop, the status and the notes are already next to the result */}
          <Link to="#application" className="inline-flex min-h-11 items-center text-link lg:hidden">
            Status and notes
          </Link>
          <p className="text-small text-muted">AI estimate. Check the proof yourself.</p>
        </div>
      </div>
    </section>
  )
}
