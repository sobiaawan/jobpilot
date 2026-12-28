import { ButtonLink, ButtonRow } from '../Button.jsx'
import { PageIntro } from '../PageIntro.jsx'
import { DemoMatchForm } from './DemoMatchForm.jsx'

function AllChecked() {
  return (
    <>
      <PageIntro title="You checked all 3 demo jobs." tabTitle="Match">
        Their results are on your Jobs page. With your own account, JobPilot checks any job post
        against your own resume, up to 10 a day.
      </PageIntro>
      <ButtonRow>
        <ButtonLink to="/register">Create your account</ButtonLink>
        <ButtonLink to="/jobs" kind="quiet">
          Open your jobs
        </ButtonLink>
      </ButtonRow>
    </>
  )
}

// The Match page of the demo. "demoJobs" are the made-up jobs that aren't on the board yet.
export function DemoMatch({ demoJobs, resume }) {
  return demoJobs.length === 0 ? (
    <AllChecked />
  ) : (
    <DemoMatchForm demoJobs={demoJobs} resume={resume} />
  )
}
