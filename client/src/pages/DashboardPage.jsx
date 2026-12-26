import { Link } from 'react-router-dom'
import { ButtonLink } from '../components/Button.jsx'
import { Icon } from '../components/Icon.jsx'
import { LoadError } from '../components/LoadError.jsx'
import { PageOutline } from '../components/Outline.jsx'
import { PageIntro } from '../components/PageIntro.jsx'
import { GapLine } from '../components/ResumeLine.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useServerData } from '../hooks/useServerData.js'
import { formatDate } from '../lib/format.js'

// What to do next: add a resume, check a first job, or check another one
function getNextStep(userName, resume, savedCount) {
  if (!resume) {
    return {
      title: `Welcome, ${userName}. Start with your resume.`,
      text: 'JobPilot looks for proof in your resume, so it needs that first. Then you can check how well you fit a job.',
      link: { to: '/resume', text: 'Add your resume' },
    }
  }
  if (savedCount === 0) {
    return {
      title: `Welcome, ${userName}. Your resume is ready, so check your first job.`,
      text: 'Paste a job post and see which of its skills your resume proves. Every job you check is saved with its score.',
      link: { to: '/match', text: 'Check your first job' },
    }
  }
  return {
    title: `Welcome back, ${userName}. You have checked ${savedCount} ${savedCount === 1 ? 'job' : 'jobs'}.`,
    text: 'Paste another job post and see which of its skills your resume proves.',
    link: { to: '/match', text: 'Check a new job' },
  }
}

// One row of the overview. Without a title, it shows that there is nothing yet.
function OverviewRow({ name, title, details, link }) {
  return (
    <div className="split items-center py-5.5">
      <dt className="font-semibold">{name}</dt>
      <dd className="min-w-0">
        {title ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Icon name="check" />
            <div className="min-w-0 flex-[1_1_12rem]">
              <p className="font-semibold wrap-anywhere">{title}</p>
              <p className="text-small text-muted">{details}</p>
            </div>
            <Link to={link.to} className="inline-flex min-h-11 items-center text-link max-sm:ml-9">
              {link.text}
            </Link>
          </div>
        ) : (
          <GapLine />
        )}
      </dd>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const { status, data, errorMessage, reload } = useServerData('/resume', '/applications')

  if (status === 'loading') return <PageOutline />
  if (status === 'failed') {
    return (
      <>
        <PageIntro title={`Welcome, ${user.name}`} tabTitle="Dashboard" />
        <LoadError message={errorMessage} onRetry={reload} />
      </>
    )
  }

  const { resume, applications } = data
  const savedCount = applications.length
  const { title, text, link } = getNextStep(user.name, resume, savedCount)

  return (
    <>
      <PageIntro title={title} tabTitle="Dashboard">
        {text}
      </PageIntro>
      <div className="mt-8">
        <ButtonLink to={link.to}>{link.text}</ButtonLink>
      </div>
      <dl className="mt-16 divide-y divide-line border-t-2 border-ink">
        <OverviewRow
          name="Your resume"
          title={resume?.fileName}
          details={resume && `Uploaded ${formatDate(resume.updatedAt)}`}
          link={{ to: '/resume', text: 'Check the text' }}
        />
        <OverviewRow
          name="Your jobs"
          title={savedCount > 0 && `${savedCount} ${savedCount === 1 ? 'job' : 'jobs'}`}
          details="Each with its score, proof and tips"
          link={{ to: '/jobs', text: 'Open your board' }}
        />
      </dl>
    </>
  )
}
