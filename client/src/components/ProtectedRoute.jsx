import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'

// Shows the page inside it only if the user is logged in
export function ProtectedRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <p className="p-8 text-center text-slate-600">Loading...</p>
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />
}
