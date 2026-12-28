import { useCallback, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CheckJobButton } from '../components/CheckJobButton.jsx'
import { BoardMessage } from '../components/jobs/BoardMessage.jsx'
import { BoardOutline } from '../components/jobs/BoardOutline.jsx'
import { EmptyBoard } from '../components/jobs/EmptyBoard.jsx'
import { JobBoard } from '../components/jobs/JobBoard.jsx'
import { LoadError } from '../components/LoadError.jsx'
import { PageOutline } from '../components/Outline.jsx'
import { PageIntro } from '../components/PageIntro.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useJobMoves } from '../hooks/useJobMoves.js'
import { useServerData } from '../hooks/useServerData.js'

function Board({ savedJobs, demoJobs, onSaved, onFailed, onMessage }) {
  const { jobs, moveJob } = useJobMoves({ savedJobs, onSaved, onFailed, onMessage })

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-7">
        <div>
          <PageIntro title="Your jobs">
            <span className="max-lg:hidden">
              Drag a job to its next step, or use its Move menu.{' '}
            </span>
            <span className="lg:hidden">Use the Move menu when something happens. </span>A longer
            green line means your resume proves more of the job.
          </PageIntro>
        </div>
        <CheckJobButton demoJobs={demoJobs}>Check a new job</CheckJobButton>
      </div>
      <JobBoard jobs={jobs} onMove={moveJob} />
    </>
  )
}

export function JobsPage() {
  const { user } = useAuth()
  const { status, data, errorMessage, reload, updateData } = useServerData(
    '/applications',
    user.isDemo && '/demo/jobs',
  )
  const { deletedJob } = useLocation().state ?? {}
  const [message, setMessage] = useState(deletedJob ? { text: `${deletedJob} is deleted.` } : null)
  const closeMessage = useCallback(() => setMessage(null), [])

  if (status === 'loading') {
    return (
      <PageOutline>
        <BoardOutline />
      </PageOutline>
    )
  }
  if (status === 'failed') {
    return (
      <>
        <PageIntro title="Your jobs" />
        <LoadError message={errorMessage} onRetry={reload} />
      </>
    )
  }

  const replaceJob = (changed) =>
    updateData(({ applications, ...rest }) => ({
      ...rest,
      applications: applications.map((job) =>
        job.id === changed.id ? { ...job, ...changed } : job,
      ),
    }))

  return (
    <>
      {data.applications.length === 0 ? (
        <EmptyBoard />
      ) : (
        <Board
          savedJobs={data.applications}
          demoJobs={data.demoJobs}
          onSaved={replaceJob}
          onFailed={reload}
          onMessage={setMessage}
        />
      )}
      <BoardMessage message={message} onClose={closeMessage} />
    </>
  )
}
