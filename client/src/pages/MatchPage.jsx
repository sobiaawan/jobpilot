import { useEffect, useState } from 'react'
import { ButtonLink } from '../components/Button.jsx'
import { LoadError } from '../components/LoadError.jsx'
import { MatchForm } from '../components/match/MatchForm.jsx'
import { MatchResult } from '../components/match/MatchResult.jsx'
import { PageOutline } from '../components/Outline.jsx'
import { PageIntro } from '../components/PageIntro.jsx'
import { SkillList } from '../components/SkillList.jsx'
import { useServerData } from '../hooks/useServerData.js'

const paths = ['/resume', '/matches/usage']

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
  const { status, data, errorMessage, reload } = useServerData(paths)
  const [match, setMatch] = useState(null)
  const [isNextJob, setIsNextJob] = useState(false)

  // The form and the result replace each other, so start at the top each time
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [match])

  function handleCheckAnother() {
    setMatch(null)
    setIsNextJob(true)
  }

  if (status === 'loading') return <PageOutline />
  if (status === 'failed') {
    return (
      <>
        <PageIntro title="How well do you fit this job?" tabTitle="Match" />
        <LoadError message={errorMessage} onRetry={reload} />
      </>
    )
  }

  const { resume, usage } = data
  if (match) return <MatchResult match={match} usage={usage} onCheckAnother={handleCheckAnother} />
  if (!resume) return <MissingResume />
  return (
    <MatchForm
      resume={resume}
      usage={usage}
      isNextJob={isNextJob}
      onMatch={setMatch}
      onTried={reload}
    />
  )
}
