import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useForm } from '../../hooks/useForm.js'
import { Button } from '../Button.jsx'
import { Notice } from '../Notice.jsx'
import { PageIntro } from '../PageIntro.jsx'

function JobChoice({ job, isChosen, onChoose }) {
  return (
    <label className="flex min-h-18 cursor-pointer items-center gap-4 border-b border-line py-2">
      <input
        type="radio"
        name="jobId"
        value={job.id}
        checked={isChosen}
        onChange={onChoose}
        className="size-5.5 shrink-0 accent-ink"
      />
      <span className="min-w-0">
        <span className="block leading-snug font-semibold">{job.jobTitle}</span>
        <span className="block text-small text-muted">{job.company}</span>
      </span>
    </label>
  )
}

// Like the text about the AIs for a real account: above the button on phones, next to the form on
// a laptop
function DemoAnswers({ className }) {
  return (
    <p className={`text-small text-pretty text-muted ${className}`}>
      The demo uses prepared answers, so nothing goes to an AI. The proof and the score follow the
      same rules as for a real job.
    </p>
  )
}

function DemoResumeInfo({ fileName }) {
  return (
    <>
      <h2 className="column-title">The demo resume</h2>
      <p className="mt-5 font-semibold wrap-anywhere">{fileName}</p>
      <p className="text-small text-muted">Made up, like the jobs</p>
      <Link to="/resume" className="inline-flex min-h-11 items-center text-link">
        Read the resume
      </Link>
      <DemoAnswers className="mt-5 border-t border-line pt-5 max-md:hidden" />
    </>
  )
}

// Visitors choose one of the made-up jobs. Its result opens like the result of a real job.
export function DemoMatchForm({ demoJobs, resume }) {
  const [chosenJob, setChosenJob] = useState(demoJobs[0])
  const navigate = useNavigate()

  async function checkJob({ jobId }) {
    const response = await api.post('/demo/matches', { jobId })
    navigate(`/jobs/${response.data.application.id}`)
  }

  const { formProps, errorMessage, isSending } = useForm({ checks: {}, onSubmit: checkJob })

  return (
    <>
      <PageIntro title="How well do you fit this job?" tabTitle="Match">
        JobPilot shows which skills of a job your resume proves, line by line. Try it with one of
        these jobs.
      </PageIntro>

      <div className="main-and-aside mt-11">
        <form {...formProps}>
          <fieldset disabled={isSending}>
            <legend className="column-title w-full">Choose a made-up job</legend>
            {demoJobs.map((job) => (
              <JobChoice
                key={job.id}
                job={job}
                isChosen={job.id === chosenJob.id}
                onChoose={() => setChosenJob(job)}
              />
            ))}
          </fieldset>
          <details className="border-b border-line">
            <summary className="cursor-pointer py-4 font-semibold">Read the job post</summary>
            <p className="max-w-[38em] pb-5 wrap-break-word whitespace-pre-wrap">
              {chosenJob.jobDescription}
            </p>
          </details>
          <div className="mt-6 space-y-6">
            <DemoAnswers className="md:hidden" />
            {errorMessage && <Notice message={errorMessage} />}
            <Button type="submit" disabled={isSending}>
              {isSending ? 'Checking...' : 'Check my match'}
            </Button>
          </div>
        </form>

        <aside>
          <DemoResumeInfo fileName={resume.fileName} />
        </aside>
      </div>
    </>
  )
}
