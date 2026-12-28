import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'
import { DemoEnded } from './demo/DemoEnded.jsx'
import { Header } from './Header.jsx'
import { PageOutline } from './Outline.jsx'
import { PageContent } from './PageContent.jsx'
import { PublicLayout } from './PublicLayout.jsx'

// Shows the page inside it only if the user is logged in
export function ProtectedRoute() {
  const { user, isLoading, hasDemoEnded } = useAuth()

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

  if (user) return <Outlet />
  if (hasDemoEnded) {
    return (
      <PublicLayout>
        <DemoEnded />
      </PublicLayout>
    )
  }
  return <Navigate to="/login" replace />
}
