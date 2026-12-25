import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'

function getLinkStyle({ isActive }) {
  const color = isActive ? 'text-blue-700' : 'text-slate-600 hover:text-slate-900'
  return `text-sm font-medium ${color}`
}

// The header that every logged-in page shares. The page shows in <Outlet />.
export function AppLayout() {
  const { logout } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-slate-200 bg-white px-6 py-4">
        <span className="text-xl font-bold text-slate-900">JobPilot</span>
        <nav className="flex gap-4">
          <NavLink to="/dashboard" className={getLinkStyle}>
            Dashboard
          </NavLink>
          <NavLink to="/resume" className={getLinkStyle}>
            Resume
          </NavLink>
        </nav>
        <button
          type="button"
          onClick={logout}
          className="ml-auto cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Log out
        </button>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  )
}
