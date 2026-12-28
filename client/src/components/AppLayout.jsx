import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'
import { DemoBar } from './demo/DemoBar.jsx'
import { Header } from './Header.jsx'
import { PageContent } from './PageContent.jsx'

const links = [
  { to: '/dashboard', name: 'Dashboard' },
  { to: '/match', name: 'Match' },
  { to: '/jobs', name: 'Jobs' },
  { to: '/resume', name: 'Resume' },
]

// The frame of every page for logged-in users. The page shows in <Outlet />.
export function AppLayout() {
  const { user } = useAuth()
  const navigate = useNavigate()

  return (
    <>
      <Header homePath="/dashboard" links={links}>
        <button
          type="button"
          onClick={() => navigate('/logout')}
          className="ml-auto min-h-11 text-small font-medium text-muted hover:text-focus"
        >
          {user.isDemo ? 'Leave demo' : 'Log out'}
        </button>
      </Header>
      {user.isDemo && <DemoBar />}
      <PageContent>
        <Outlet />
      </PageContent>
    </>
  )
}
