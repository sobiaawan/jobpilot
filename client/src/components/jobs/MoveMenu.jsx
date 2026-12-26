import { statuses } from '../../lib/jobs.js'
import { Icon } from '../Icon.jsx'

// You see the word "Move", but on top of it is a normal select field that you can't see. So
// phones open their own list, and the arrow keys work without any extra code.
export function MoveMenu({ job, hasFocus, onMove }) {
  return (
    <label className="relative inline-flex min-h-11 items-center gap-1.5 rounded-sm text-small text-link outline-offset-2 outline-focus has-focus-visible:outline-3">
      Move
      <Icon name="down" className="size-3.5" />
      <select
        aria-label={`Move ${job.jobTitle} at ${job.company} to`}
        value={job.status}
        autoFocus={hasFocus}
        onChange={(event) => onMove(job, event.target.value)}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      >
        {statuses.map(({ value, name }) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}
