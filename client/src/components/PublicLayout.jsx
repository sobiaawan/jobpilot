import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'
import { Header } from './Header.jsx'
import { PageContent } from './PageContent.jsx'

const linksForVisitors = [
  { to: '/login', name: 'Log in' },
  { to: '/register', name: 'Create an account' },
]
const linksForUsers = [{ to: '/dashboard', name: 'Go to your dashboard' }]

// The frame of the pages that everyone can see
export function PublicLayout() {
  const { user } = useAuth()

  return (
    <>
      <Header homePath="/" links={user ? linksForUsers : linksForVisitors} />
      <PageContent>
        <Outlet />
      </PageContent>
    </>
  )
}
