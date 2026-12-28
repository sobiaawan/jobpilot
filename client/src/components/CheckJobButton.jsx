import { ButtonLink } from './Button.jsx'

// Opens the Match page. A demo only has a few jobs to check ("demoJobs"). When none is left, the
// button offers an account instead, so it never promises something that isn't there.
export function CheckJobButton({ demoJobs, children }) {
  return demoJobs?.length === 0 ? (
    <ButtonLink to="/register">Create your account</ButtonLink>
  ) : (
    <ButtonLink to="/match">{children}</ButtonLink>
  )
}
