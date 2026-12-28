import { Link } from 'react-router-dom'

// Full width on phones, so it is easy to tap
const style =
  'inline-flex min-h-13 w-full scroll-my-6 items-center justify-center rounded-md px-6.5 py-2 text-center text-body font-semibold sm:w-auto'

const kinds = {
  main: 'bg-ink text-white hover:bg-focus',
  danger: 'bg-error text-white hover:bg-error/90', // for a step that can't be undone
  quiet: 'border-2 border-ink hover:border-focus hover:text-focus',
}

export function Button({ type = 'button', kind = 'main', disabled = false, ...props }) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`${style} ${disabled ? 'bg-pale text-muted' : kinds[kind]}`}
      {...props}
    />
  )
}

// Looks like a button, but opens a page
export function ButtonLink({ kind = 'main', ...props }) {
  return <Link className={`${style} ${kinds[kind]}`} {...props} />
}

// The buttons below the title of a page. On phones, they are below each other.
export function ButtonRow({ children }) {
  return <div className="mt-8 flex flex-wrap gap-x-4 gap-y-3">{children}</div>
}
