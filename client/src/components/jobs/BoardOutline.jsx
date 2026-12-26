import { statuses } from '../../lib/jobs.js'
import { Bar } from '../Outline.jsx'

const jobsPerColumn = [3, 2, 1, 1, 1]

// The shape of the board while it loads
export function BoardOutline() {
  return (
    <div aria-hidden="true">
      <Bar width="17rem" height="3.5rem" />
      <div className="mt-5">
        <Bar width="34rem" height="1.5rem" />
      </div>
      <div className="mt-20 grid grid-cols-1 gap-x-7 gap-y-12 lg:grid-cols-5">
        {statuses.map(({ value }, column) => (
          <div key={value} className="border-t-2 border-line">
            {Array.from({ length: jobsPerColumn[column] }, (_, index) => (
              <div key={index} className="space-y-2.5 border-b border-line py-5">
                <Bar width="80%" />
                <Bar width="55%" />
                <Bar height="1.25rem" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
