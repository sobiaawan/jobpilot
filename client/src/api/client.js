import axios from 'axios'

const TOKEN_KEY = 'jobpilot_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

export const api = axios.create({ baseURL: '/api' })

// Add the login token to every request, if we have one
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function getErrorMessage(error) {
  return (
    error.response?.data?.error ??
    'Could not reach the server. Please try again.'
  )
}
