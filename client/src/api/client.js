import axios from 'axios'

const TOKEN_KEY = 'jobpilot_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

// Calls "handleChange" when another tab logs in, logs out or opens a demo. Returns a function
// that stops it.
export function watchOtherTabs(handleChange) {
  const checkKey = ({ key }) => {
    if (key === TOKEN_KEY) handleChange()
  }
  window.addEventListener('storage', checkKey)
  return () => window.removeEventListener('storage', checkKey)
}

export const api = axios.create({ baseURL: '/api' })

// Add the login token to every request, if we have one. Only "deleteDemo" brings its own.
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token && !config.headers.has('Authorization')) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

// Deletes the data of a demo. Nobody has to wait for this. If it fails, the server deletes the
// demo when its time is over.
export function deleteDemo(token) {
  const headers = { Authorization: `Bearer ${token}` }
  api.delete('/demo', { headers }).catch(() => {})
}

// Calls "handleEnd" when the server says that this demo has ended. Returns a function that stops
// it. A late reply for an older login doesn't matter.
export function watchDemoEnd(handleEnd) {
  const id = api.interceptors.response.use(undefined, (error) => {
    const isThisLogin = error.config?.headers.get('Authorization') === `Bearer ${getToken()}`
    if (error.response?.data?.demoHasEnded && isThisLogin) handleEnd()
    return Promise.reject(error)
  })
  return () => api.interceptors.response.eject(id)
}

export function getErrorMessage(error) {
  return (
    error.response?.data?.error ??
    'Could not reach the server. Please try again.'
  )
}
