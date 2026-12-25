import { useEffect, useRef } from 'react'
import { useTabTitle } from '../../hooks/useTabTitle.js'
import { Button } from '../Button.jsx'
import { Icon } from '../Icon.jsx'
import { ChecksLeft } from './ChecksLeft.jsx'
import { MatchSkills } from './MatchSkills.jsx'
import { ScoreBreakdown } from './ScoreBreakdown.jsx'
import { TipList } from './TipList.jsx'

export function MatchResult({ match, usage, onCheckAnother }) {
  const { jobTitle, company, matchScore, scoreLabel, scoreReason, scoreBreakdown, tips } = match
  const heading = useRef(null)

  useTabTitle(`${matchScore} of 100, ${jobTitle}`)

  // The result replaces the form, so the keyboard and screen readers continue here
  useEffect(() => {
    heading.current.focus({ preventScroll: true })
  }, [])

  return (
    <>
      {/* A wide score, such as 100, gets more than its usual 30% */}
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
          <h1 ref={heading} tabIndex={-1} className="mt-1 text-title">
            <span className="sr-only">{matchScore} of 100. </span>
            {scoreLabel}
          </h1>
          <p className="mt-3.5 max-w-[36em] text-lead text-pretty wrap-break-word">{scoreReason}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6">
            <a href="#tips" className="inline-flex min-h-11 items-center text-link">
              See what to change
            </a>
            <p className="text-small text-muted">AI estimate. Check the proof yourself.</p>
          </div>
        </div>
      </section>

      <ScoreBreakdown parts={scoreBreakdown} />
      <MatchSkills match={match} />

      <section className="mt-20 border-t-2 border-ink pt-10">
        <h2 id="tips" tabIndex={-1} className="scroll-mt-8 text-section">
          What to change before you apply
        </h2>
        <TipList tips={tips} />
      </section>

      <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Button onClick={onCheckAnother}>Check another job</Button>
        <ChecksLeft usage={usage} />
        <p className="flex items-center gap-2">
          <Icon name="check" className="size-5" />
          This result is saved to your applications.
        </p>
      </div>
    </>
  )
}
