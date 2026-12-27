import { JobLink } from './JobLink.jsx'
import { MatchChart } from './MatchChart.jsx'

// The answer in one sentence, the chart, and the best jobs to apply to next
export function BestMatches({ answer, levels, total, nextJobs }) {
  // Makes "3 of your 8" bold. With brackets in the pattern, split() keeps this part of the text.
  const [start, numbers, end] = answer.split(/(\d+ of your \d+)/)

  return (
    <>
      <p className="mt-2.5 text-pretty">
        {start}
        {numbers && <strong>{numbers}</strong>}
        {end}
      </p>
      <MatchChart levels={levels} />
      <p className="mt-3.5 text-small text-balance text-muted">{total}</p>
      {nextJobs.length > 0 && (
        <>
          <h3 className="mt-6.5 mb-1 font-bold text-balance">
            Your best matches without an application
          </h3>
          <ol>
            {nextJobs.map((job) => (
              <li key={job.id} className="flex items-baseline gap-3.5">
                <span className="min-w-7.5 text-lead font-bold tracking-[-0.03em]">
                  <span className="sr-only">Score </span>
                  {job.matchScore}
                </span>
                <JobLink job={job} />
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  )
}
