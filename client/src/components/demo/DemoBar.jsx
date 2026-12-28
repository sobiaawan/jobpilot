import { Link } from 'react-router-dom'

// On every page of the demo, so nobody takes the made-up data for real
export function DemoBar() {
  return (
    <aside aria-label="Demo" className="bg-pale">
      <div className="page flex flex-wrap items-center justify-between gap-x-8 py-2">
        <p className="py-1 text-small text-pretty">
          <strong className="font-bold">This is a demo</strong> with made-up data. Only you see your
          changes.
        </p>
        <Link to="/register" className="inline-flex min-h-11 items-center text-small text-link">
          Create your account
        </Link>
      </div>
    </aside>
  )
}
