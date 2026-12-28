import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'

// Logging out is a page change, so the question about unsaved changes also comes before it.
// Someone who leaves the demo comes back to the start page.
export function LogoutPage() {
  const { user, logout } = useAuth()
  const [nextPage] = useState(user?.isDemo ? '/' : '/login')

  useEffect(logout)

  return user ? null : <Navigate to={nextPage} replace />
}
