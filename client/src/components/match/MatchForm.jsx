import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useForm } from '../../hooks/useForm.js'
import { formatNumber } from '../../lib/format.js'
import { isFilled } from '../../lib/formChecks.js'
import { Button } from '../Button.jsx'
import { FormField } from '../FormField.jsx'
import { Notice } from '../Notice.jsx'
import { PageIntro } from '../PageIntro.jsx'
import { ResultOutline } from '../ResultOutline.jsx'
import { AiPrivacy } from './AiPrivacy.jsx'
import { ChecksLeft } from './ChecksLeft.jsx'
import { ResumeInfo } from './ResumeInfo.jsx'
import { WaitingMessage } from './WaitingMessage.jsx'

// The server has the same limits
const MIN_LENGTH = 50
const MAX_LENGTH = 15_000

const getLength = (text) => text.trim().length

function isJobDescription(text) {
  if (getLength(text) < MIN_LENGTH) {
    return `Please paste at least ${MIN_LENGTH} characters of the job description.`
  }
  return getLength(text) <= MAX_LENGTH
    ? ''
    : `The job description is too long. The limit is ${formatNumber(MAX_LENGTH)} characters.`
}

const checks = {
  jobTitle: isFilled('Job title'),
  company: isFilled('Company'),
  jobDescription: isJobDescription,
}

// "onFailed" loads the number of checks again, because a failed try can also cost one
export function MatchForm({ resume, usage, onFailed }) {
  const [length, setLength] = useState(0)
  const navigate = useNavigate()
  const lastCheck = useRef({})

  // Trying the same text again is the same check, so the server never saves its result twice.
  // Without HTTPS, some browsers can't create an id. Then the server does it.
  function getCheckId(job) {
    const text = JSON.stringify(job)
    if (lastCheck.current.text !== text) {
      lastCheck.current = { text, id: window.crypto.randomUUID?.() }
    }
    return lastCheck.current.id
  }

  async function checkJob(job) {
    try {
      const response = await api.post('/matches', { ...job, checkId: getCheckId(job) })
      navigate(`/jobs/${response.data.application.id}`)
    } catch (error) {
      onFailed()
      throw error
    }
  }

  const { formProps, fieldErrors, errorMessage, isSending } = useForm({
    checks,
    onSubmit: checkJob,
  })
  const hasNoChecks = usage.left === 0
  const buttonText = errorMessage && !hasNoChecks ? 'Try again' : 'Check my match'

  return (
    <>
      <PageIntro title="How well do you fit this job?" tabTitle="Match">
        Paste a job post. JobPilot shows which of its skills your resume proves, line by line.
      </PageIntro>

      <div className="main-and-aside mt-11">
        <form {...formProps}>
          <h2 className="column-title">The job</h2>
          <div className="mt-5.5 grid gap-x-6 gap-y-5.5 sm:grid-cols-2">
            <FormField
              label="Job title"
              name="jobTitle"
              error={fieldErrors.jobTitle}
              isLocked={isSending}
              maxLength={150}
            />
            <FormField
              label="Company"
              name="company"
              error={fieldErrors.company}
              isLocked={isSending}
              maxLength={150}
            />
          </div>
          <div className="mt-5.5">
            <FormField
              as="textarea"
              label="Job description"
              name="jobDescription"
              hint={!isSending && 'Paste the whole post, so nothing it asks for is missed.'}
              counter={
                !isSending && `${formatNumber(length)} of ${formatNumber(MAX_LENGTH)} characters`
              }
              error={fieldErrors.jobDescription}
              isLocked={isSending}
              onChange={(event) => setLength(getLength(event.target.value))}
              className={`py-3 ${isSending ? 'h-31 resize-none' : 'h-93 resize-y'}`}
            />
          </div>

          <div className="mt-6 space-y-6">
            <AiPrivacy className="md:hidden" />
            {errorMessage && errorMessage !== usage.message && (
              <Notice message={`${errorMessage} Your text is still here.`} />
            )}
            {hasNoChecks && !isSending && <Notice kind="limit" message={usage.message} />}

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button type="submit" disabled={isSending || hasNoChecks}>
                {isSending ? 'Checking...' : buttonText}
              </Button>
              {!isSending && <ChecksLeft usage={usage} />}
              <div role="status" className="flex-[1_1_17rem]">
                {isSending && <WaitingMessage />}
              </div>
            </div>
          </div>
        </form>

        <aside className={isSending ? 'max-md:hidden' : ''}>
          <ResumeInfo resume={resume} />
        </aside>
      </div>

      {isSending && (
        <div className="mt-12 border-t-2 border-line pt-11">
          <ResultOutline />
        </div>
      )}
    </>
  )
}
