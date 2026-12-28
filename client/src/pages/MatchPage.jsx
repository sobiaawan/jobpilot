import { ButtonLink } from '../components/Button.jsx'
import { DemoMatch } from '../components/demo/DemoMatch.jsx'
import { LoadError } from '../components/LoadError.jsx'
import { MatchForm } from '../components/match/MatchForm.jsx'
import { PageOutline } from '../components/Outline.jsx'
import { PageIntro } from '../components/PageIntro.jsx'
import { SkillList } from '../components/SkillList.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useServerData } from '../hooks/useServerData.js'

function MissingResume() {
  return (
    <>
      <PageIntro title="Add your resume first" tabTitle="Match">
        JobPilot looks for proof in your resume, so it needs one before it can check a job. Upload a
        PDF, up to 5 MB and 20 pages.
      </PageIntro>
      <div className="mt-8 mb-16">
        <ButtonLink to="/resume">Upload your resume</ButtonLink>
      </div>
      <SkillList skills={[{ name: 'Any job you paste' }]} />
    </>
  )
}

export function MatchPage() {
  const { user } = useAuth()
  const { status, data, errorMessage, reload } = useServerData(
    '/resume',
    user.isDemo ? '/demo/jobs' : '/matches/usage',
  )

  if (status === 'loading') return <PageOutline />
  if (status === 'failed') {
    return (
      <>
        <PageIntro title="How well do you fit this job?" tabTitle="Match" />
        <LoadError message={errorMessage} onRetry={reload} />
      </>
    )
  }

  const { resume, usage, demoJobs } = data
  if (user.isDemo) return <DemoMatch demoJobs={demoJobs} resume={resume} />
  if (!resume) return <MissingResume />
  return <MatchForm resume={resume} usage={usage} onFailed={reload} />
}
