import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'
import { Header } from './Header.jsx'
import { PageContent } from './PageContent.jsx'

const links = [
  { to: '/dashboard', name: 'Dashboard' },
  { to: '/match', name: 'Match' },
  { to: '/resume', name: 'Resume' },
]

// The frame of every page for logged-in users. The page shows in <Outlet />.
export function AppLayout() {
  const { logout } = useAuth()

  return (
    <>
      <Header homePath="/dashboard" links={links}>
        <button
          type="button"
          onClick={logout}
          className="ml-auto min-h-11 text-small font-medium text-muted hover:text-focus"
        >
          Log out
        </button>
      </Header>
      <PageContent>
        <Outlet />
      </PageContent>
    </>
  )
}
