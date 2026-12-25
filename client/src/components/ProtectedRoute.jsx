import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'
import { Header } from './Header.jsx'
import { PageOutline } from './Outline.jsx'
import { PageContent } from './PageContent.jsx'

// Shows the page inside it only if the user is logged in
export function ProtectedRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <>
        <Header homePath="/" links={[]} />
        <PageContent>
          <PageOutline />
        </PageContent>
      </>
    )
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />
}
