import { Bar } from '../Outline.jsx'

function OutlinePart({ title, rowCount }) {
  return (
    <div>
      <Bar width={title} height="2rem" />
      <div className="mt-4">
        <Bar width="85%" />
      </div>
      <div className="mt-7 border-t-2 border-line">
        {Array.from({ length: rowCount }, (_, index) => (
          <div key={index} className="flex min-h-19 items-center gap-5 border-b border-line">
            <Bar width="7rem" />
            <Bar width="9rem" />
          </div>
        ))}
      </div>
    </div>
  )
}

// The shape of the dashboard while it loads
export function DashboardOutline() {
  return (
    <div aria-hidden="true">
      <Bar width="46rem" height="3.5rem" />
      <div className="mt-5">
        <Bar width="36rem" height="1.5rem" />
      </div>
      <div className="mt-8">
        <Bar width="12rem" height="3.25rem" />
      </div>
      <div className="mt-15 two-parts">
        <OutlinePart title="28rem" rowCount={4} />
        <OutlinePart title="15rem" rowCount={5} />
      </div>
    </div>
  )
}
