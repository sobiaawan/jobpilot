import { startWithCapital } from '../../lib/format.js'

export function TipList({ tips }) {
  if (tips.length === 0) {
    return (
      <p className="mt-5 max-w-[38em] text-pretty">
        No tip passed our checks this time. Start with the skills above that have no proof yet.
      </p>
    )
  }

  return (
    <ol className="mt-7 space-y-7">
      {tips.map(({ requirement, advice, resumeLine }) => (
        <li key={`${requirement}: ${advice}`} className="split">
          <strong className="font-semibold wrap-break-word md:pr-6">
            {startWithCapital(requirement)}
          </strong>
          <div className="max-w-[38em]">
            <p className="text-pretty">{advice}</p>
            {resumeLine && (
              <p className="mt-2 text-small text-muted">
                The line to change:{' '}
                <q className="font-resume text-ink wrap-break-word">{resumeLine}</q>
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
