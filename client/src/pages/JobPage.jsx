import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ButtonLink } from '../components/Button.jsx'
import { CheckJobButton } from '../components/CheckJobButton.jsx'
import { Icon } from '../components/Icon.jsx'
import { DeleteJob } from '../components/job/DeleteJob.jsx'
import { JobTracker } from '../components/job/JobTracker.jsx'
import { MatchSkills } from '../components/job/MatchSkills.jsx'
import { ScoreBreakdown } from '../components/job/ScoreBreakdown.jsx'
import { ScoreSummary } from '../components/job/ScoreSummary.jsx'
import { TipList } from '../components/job/TipList.jsx'
import { LoadError } from '../components/LoadError.jsx'
import { PageOutline } from '../components/Outline.jsx'
import { PageIntro } from '../components/PageIntro.jsx'
import { ResultOutline } from '../components/ResultOutline.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useServerData } from '../hooks/useServerData.js'
import { useTabTitle } from '../hooks/useTabTitle.js'

function BackToJobs() {
  return (
    <Link to="/jobs" className="mb-7 inline-flex min-h-11 items-center gap-2 text-link">
      <Icon name="back" className="size-4" />
      Your jobs
    </Link>
  )
}

function MissingJob() {
  return (
    <>
      <PageIntro title="This job isn't here" tabTitle="Job not found">
        It may have been deleted, or the address isn&apos;t complete.
      </PageIntro>
      <div className="mt-8">
        <ButtonLink to="/jobs">See your jobs</ButtonLink>
      </div>
    </>
  )
}

function SavedJob({ job, demoJobs, onSaved }) {
  const heading = useRef(null)
  useTabTitle(`${job.jobTitle}, ${job.company}`)

  // The result is the reason to come here, so the keyboard and screen readers start with it
  useEffect(() => {
    heading.current.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <BackToJobs />
      <ScoreSummary job={job} headingRef={heading} />
      <ScoreBreakdown parts={job.scoreBreakdown} />

      <div className="mt-16 grid grid-cols-1 items-start gap-x-16 gap-y-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:gap-y-10">
        <div>
          <MatchSkills match={job} />
          <section className="mt-18 border-t-2 border-ink pt-10">
            <h2 id="tips" tabIndex={-1} className="scroll-mt-8 text-section">
              What to change before you apply
            </h2>
            <TipList tips={job.tips} />
          </section>
          <details className="mt-12 border-y border-line">
            <summary className="cursor-pointer py-4 font-semibold">The job post</summary>
            <p className="max-w-[38em] pb-5 wrap-break-word whitespace-pre-wrap">
              {job.jobDescription}
            </p>
          </details>
        </div>

        <section
          aria-labelledby="application"
          className="lg:row-span-2 lg:[@media(min-height:45rem)]:sticky lg:[@media(min-height:45rem)]:top-6"
        >
          <h2
            id="application"
            tabIndex={-1}
            className="scroll-mt-8 text-section max-lg:border-t-2 max-lg:border-ink max-lg:pt-10 lg:column-title"
          >
            Your application
          </h2>
          <JobTracker job={job} onSaved={onSaved} />
          <div className="mt-6.5 border-t border-line pt-3">
            <DeleteJob job={job} />
          </div>
        </section>

        <div>
          <CheckJobButton demoJobs={demoJobs}>Check another job</CheckJobButton>
        </div>
      </div>
    </>
  )
}

export function JobPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { status, data, errorMessage, reload, updateData } = useServerData(
    `/applications/${id}`,
    user.isDemo && '/demo/jobs',
  )

  if (status === 'loading') {
    return (
      <PageOutline>
        <ResultOutline />
      </PageOutline>
    )
  }
  if (status === 'missing') return <MissingJob />
  if (status === 'failed') {
    return (
      <>
        <PageIntro title="Your job" />
        <LoadError message={errorMessage} onRetry={reload} />
      </>
    )
  }

  const { application, demoJobs } = data
  return (
    <SavedJob
      key={application.id}
      job={application}
      demoJobs={demoJobs}
      onSaved={(change) =>
        updateData((current) => ({
          ...current,
          application: { ...current.application, ...change },
        }))
      }
    />
  )
}
