import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'

// Logging out is a page change, so the question about unsaved changes also comes before it
export function LogoutPage() {
  const { user, logout } = useAuth()

  useEffect(logout)

  return user ? null : <Navigate to="/login" replace />
}
