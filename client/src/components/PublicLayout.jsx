import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'
import { Header } from './Header.jsx'
import { PageContent } from './PageContent.jsx'

const linksForVisitors = [
  { to: '/login', name: 'Log in' },
  { to: '/register', name: 'Create an account' },
]
const linksForUsers = [{ to: '/dashboard', name: 'Go to your dashboard' }]
const linksForDemo = [{ to: '/dashboard', name: 'Back to the demo' }]

function getLinks(user) {
  if (!user) return linksForVisitors
  return user.isDemo ? linksForDemo : linksForUsers
}

// The frame of the pages that everyone can see. The page is "children", or shows in <Outlet />.
export function PublicLayout({ children = <Outlet /> }) {
  const { user } = useAuth()

  return (
    <>
      <Header homePath="/" links={getLinks(user)} />
      <PageContent>{children}</PageContent>
    </>
  )
}
