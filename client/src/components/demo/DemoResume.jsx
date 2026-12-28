import { ButtonLink } from '../Button.jsx'
import { PageIntro } from '../PageIntro.jsx'
import { ResumeText } from '../ResumeText.jsx'

// The Resume page of the demo. The resume stays the same, because the prepared answers fit it.
export function DemoResume({ resume }) {
  return (
    <>
      <PageIntro title="Your resume">JobPilot looks for proof in this text.</PageIntro>
      <div className="main-and-aside mt-11">
        <section className="md:order-last">
          <h2 className="column-title">Your file</h2>
          <p className="mt-5 font-semibold wrap-anywhere">{resume.fileName}</p>
          <p className="text-small text-muted">Made up, like the jobs</p>
          <p className="mt-5 mb-5 text-pretty">
            The demo keeps this resume, because its prepared answers only fit this one. With your
            own account, JobPilot reads yours.
          </p>
          <ButtonLink to="/register">Create your account</ButtonLink>
        </section>
        <ResumeText text={resume.text} />
      </div>
    </>
  )
}
