import { Link, NavLink } from 'react-router-dom'

function getLinkStyle({ isActive }) {
  const look = isActive
    ? 'font-bold shadow-[inset_0_-3px_0_var(--color-ink)]'
    : 'font-medium text-muted hover:text-focus'
  return `flex min-h-11 items-center text-small ${look}`
}

// The top of every page: the name, the links of this part of the app, and maybe a button.
// Without a button, the links move to the right. On a phone, they have their own row.
export function Header({ homePath, links, children }) {
  return (
    <header className="border-b border-line">
      <Link
        to="#content"
        className="sr-only rounded-md bg-ink px-4 py-3 text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:px-4 focus:py-3"
      >
        Skip to the content
      </Link>
      <div className="page flex flex-wrap items-center gap-x-8 gap-y-1 py-3.5">
        <Link
          to={homePath}
          className="flex min-h-11 items-center text-[1.4375rem] font-extrabold tracking-[-0.035em]"
        >
          JobPilot
        </Link>
        <nav
          aria-label="Main"
          className="flex gap-6 max-md:order-last max-md:basis-full md:last:ml-auto"
        >
          {links.map(({ to, name }) => (
            <NavLink key={to} to={to} className={getLinkStyle}>
              {name}
            </NavLink>
          ))}
        </nav>
        {children}
      </div>
    </header>
  )
}
