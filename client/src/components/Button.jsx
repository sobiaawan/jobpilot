import { Link } from 'react-router-dom'

// Full width on phones, so it is easy to tap
const style =
  'inline-flex min-h-13 w-full scroll-my-6 items-center justify-center rounded-md px-6.5 py-2 text-center text-body font-semibold sm:w-auto'
const activeStyle = 'bg-ink text-white hover:bg-focus'

export function Button({ type = 'button', disabled = false, ...props }) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`${style} ${disabled ? 'bg-pale text-muted' : activeStyle}`}
      {...props}
    />
  )
}

// Looks like a button, but opens a page
export function ButtonLink(props) {
  return <Link className={`${style} ${activeStyle}`} {...props} />
}
