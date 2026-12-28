import { useEffect, useState } from 'react'
import {
  api,
  clearToken,
  deleteDemo,
  getToken,
  saveToken,
  watchDemoEnd,
  watchOtherTabs,
} from '../api/client.js'
import { AuthContext } from './AuthContext.js'

// Ask the server who the saved token belongs to
async function fetchSavedUser() {
  try {
    const response = await api.get('/auth/me')
    return response.data.user
  } catch (error) {
    // Only forget the token if the server rejected it, not if it is offline. The token of an
    // ended demo stays, so the page can still say what happened after a reload.
    const { status, data } = error.response ?? {}
    if (status === 401 && !data.demoHasEnded) clearToken()
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(getToken()))
  const [hasDemoEnded, setHasDemoEnded] = useState(false)

  // All tabs share one login. If another tab changes it, start again, so this tab never says
  // "This is a demo" while it already works with a real account.
  useEffect(() => watchOtherTabs(() => window.location.reload()), [])

  // A demo can end at any moment, so any reply of the server can tell us
  useEffect(
    () =>
      watchDemoEnd(() => {
        setUser(null)
        setHasDemoEnded(true)
      }),
    [],
  )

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

  // Nobody needs the data of a demo after leaving it
  function dropDemo() {
    const token = getToken()
    if (user?.isDemo && token) deleteDemo(token)
  }

  async function authenticate(path, formData) {
    const response = await api.post(path, formData)
    dropDemo()
    saveToken(response.data.token)
    setUser(response.data.user)
    setHasDemoEnded(false)
  }

  const register = (formData) => authenticate('/auth/register', formData)
  const login = (formData) => authenticate('/auth/login', formData)
  const startDemo = () => authenticate('/demo')

  function logout() {
    dropDemo()
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext value={{ user, isLoading, hasDemoEnded, register, login, startDemo, logout }}>
      {children}
    </AuthContext>
  )
}
