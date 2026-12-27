import { Link } from 'react-router-dom'
import { ButtonLink } from '../components/Button.jsx'
import { BestMatches } from '../components/dashboard/BestMatches.jsx'
import { DashboardOutline } from '../components/dashboard/DashboardOutline.jsx'
import { SkillGaps } from '../components/dashboard/SkillGaps.jsx'
import { LoadError } from '../components/LoadError.jsx'
import { PageOutline } from '../components/Outline.jsx'
import { PageIntro } from '../components/PageIntro.jsx'
import { GapLine } from '../components/ResumeLine.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useServerData } from '../hooks/useServerData.js'

// The server decides what to do next. These are the pages for it.
const nextPages = { 'upload-resume': '/resume', 'check-job': '/match' }

// Before the first job: what will be here later
function NothingYet({ children }) {
  return (
    <>
      <p className="mt-2.5 mb-5.5 text-pretty">{children}</p>
      <GapLine />
    </>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const { status, data, errorMessage, reload } = useServerData('/dashboard')

  if (status === 'loading') {
    return (
      <PageOutline>
        <DashboardOutline />
      </PageOutline>
    )
  }
  if (status !== 'ready') {
    return (
      <>
        <PageIntro title={`Welcome, ${user.name}`} tabTitle="Dashboard" />
        <LoadError message={errorMessage} onRetry={reload} />
      </>
    )
  }

  const { title, text, nextStep, jobCount, matches, skills, newestJob } = data.dashboard
  const hasJobs = jobCount > 0

  return (
    <>
      <PageIntro title={title} tabTitle="Dashboard">
        {text}
      </PageIntro>
      <div className="mt-8 flex flex-wrap items-center gap-x-6.5 gap-y-2">
        <ButtonLink to={nextPages[nextStep.action]}>{nextStep.text}</ButtonLink>
        {hasJobs && (
          <Link to="/jobs" className="inline-flex min-h-11 items-center text-link">
            Open your jobs
          </Link>
        )}
      </div>
      <div className="mt-15 two-parts">
        <section>
          <h2 className="text-section">Are you applying to your best matches?</h2>
          {hasJobs ? (
            <BestMatches {...matches} />
          ) : (
            <NothingYet>
              You get one box for each job you check. It is filled when you apply.
            </NothingYet>
          )}
        </section>
        <section>
          <h2 className="text-section">Skills to learn next</h2>
          {hasJobs ? (
            <SkillGaps {...skills} allJobs={jobCount} newestJob={newestJob} />
          ) : (
            <NothingYet>From 3 jobs on, you see which skills are missing most often.</NothingYet>
          )}
        </section>
      </div>
    </>
  )
}
