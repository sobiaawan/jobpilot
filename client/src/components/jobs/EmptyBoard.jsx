import { statuses } from '../../lib/jobs.js'
import { ButtonLink } from '../Button.jsx'
import { PageIntro } from '../PageIntro.jsx'
import { GapLine } from '../ResumeLine.jsx'

// Before the first job: what the board is for, and what its columns mean
export function EmptyBoard() {
  return (
    <>
      <PageIntro title="No jobs yet. Check your first one." tabTitle="Your jobs">
        Every job you check is saved here. Move it along when something happens, so you always know
        what comes next.
      </PageIntro>
      <div className="mt-8">
        <ButtonLink to="/match">Check your first job</ButtonLink>
      </div>
      <dl className="mt-16 mb-10 gap-x-7 max-lg:border-t-2 max-lg:border-ink lg:grid lg:grid-cols-5">
        {statuses.map(({ name, meaning }) => (
          <div
            key={name}
            className="max-lg:grid max-lg:grid-cols-[6rem_minmax(0,1fr)] max-lg:items-baseline max-lg:gap-x-3 max-lg:border-b max-lg:border-line max-lg:py-3.5"
          >
            <dt className="font-semibold lg:column-title">{name}</dt>
            <dd className="text-small text-balance text-muted lg:mt-3.5">{meaning}</dd>
          </div>
        ))}
      </dl>
      <GapLine />
    </>
  )
}
