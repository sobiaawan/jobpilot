import { Link } from 'react-router-dom'

export function JobLink({ job }) {
  return (
    <Link to={`/jobs/${job.id}`} className="block w-fit py-2.25 text-link wrap-anywhere">
      {job.jobTitle}, {job.company}
    </Link>
  )
}
