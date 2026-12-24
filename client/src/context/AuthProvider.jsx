import { useEffect, useState } from 'react'
import { api, clearToken, getToken, saveToken } from '../api/client.js'
import { AuthContext } from './AuthContext.js'

// Ask the server who the saved token belongs to
async function fetchSavedUser() {
  try {
    const response = await api.get('/auth/me')
    return response.data.user
  } catch (error) {
    // Only forget the token if the server rejected it, not if it is offline
    if (error.response?.status === 401) clearToken()
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(getToken()))

  // When the page loads, restore the login if there is a saved token
  useEffect(() => {
    if (!getToken()) return

    // React can run this effect twice in development. Ignore the old run,
    // so a late reply cannot log the user back in after they log out.
    let isCurrent = true

    async function restoreLogin() {
      const savedUser = await fetchSavedUser()
      if (!isCurrent) return
      setUser(savedUser)
      setIsLoading(false)
    }

    restoreLogin()

    return () => {
      isCurrent = false
    }
  }, [])

  async function authenticate(path, formData) {
    const response = await api.post(path, formData)
    saveToken(response.data.token)
    setUser(response.data.user)
  }

  const register = (formData) => authenticate('/auth/register', formData)
  const login = (formData) => authenticate('/auth/login', formData)

  function logout() {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext value={{ user, isLoading, register, login, logout }}>
      {children}
    </AuthContext>
  )
}
