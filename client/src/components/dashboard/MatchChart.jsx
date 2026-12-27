// Many jobs get smaller boxes, so the chart always fits on the screen
const boxSizes = [
  { maxJobs: 24, box: 'size-5.5 rounded-sm', gap: 'gap-1.25' },
  { maxJobs: 96, box: 'size-3.25 rounded-xs', gap: 'gap-0.75' },
  { maxJobs: Infinity, box: 'size-2 rounded-xs', gap: 'gap-0.5' },
]

function Box({ isApplied = false, size }) {
  return <span className={`border-2 border-ink ${isApplied ? 'bg-ink' : ''} ${size}`} />
}

function Legend() {
  return (
    <p
      aria-hidden="true"
      className="mt-5 mb-2.5 flex flex-wrap gap-x-5 gap-y-1 text-small text-muted"
    >
      <span className="max-sm:basis-full">Each box is one job:</span>
      <span className="flex items-center gap-2">
        <Box isApplied size="size-4 rounded-sm" />
        applied
      </span>
      <span className="flex items-center gap-2">
        <Box size="size-4 rounded-sm" />
        not applied yet
      </span>
    </p>
  )
}

// One row for each level, from strong to weak matches, and one box for each job. Every row has
// its numbers in words too, so the boxes are only for the eyes. All rows share the same columns
// (subgrid), so that a full line of boxes means the same number of jobs in every row.
export function MatchChart({ levels }) {
  const largestRow = Math.max(...levels.map(({ applied, open }) => applied + open))
  const { box, gap } = boxSizes.find(({ maxJobs }) => largestRow <= maxJobs)

  return (
    <>
      <Legend />
      <ul className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 border-t-2 border-ink sm:grid-cols-[8.25rem_minmax(0,1fr)_auto]">
        {levels.map(({ label, from, to, applied, open, text }) => {
          const jobCount = applied + open
          return (
            <li
              key={label}
              className="col-span-full grid min-h-19 grid-cols-subgrid items-baseline gap-y-2.5 border-b border-line py-3 sm:items-center"
            >
              <div>
                <p className="leading-snug font-semibold">{label}</p>
                <p className="text-small text-muted">
                  {from} to {to}
                </p>
              </div>
              <p
                className={`text-right text-small sm:col-start-3 sm:row-start-1 ${jobCount > 0 ? 'font-semibold' : 'text-muted'}`}
              >
                {text}
              </p>
              {jobCount > 0 && (
                <div
                  aria-hidden="true"
                  className={`flex flex-wrap max-sm:col-span-2 max-sm:mb-1 sm:col-start-2 sm:row-start-1 ${gap}`}
                >
                  {Array.from({ length: jobCount }, (_, index) => (
                    <Box key={index} isApplied={index < applied} size={box} />
                  ))}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
