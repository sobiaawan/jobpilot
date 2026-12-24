import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client.js'
import { useAuth } from '../context/AuthContext.js'

// The shared layout and sending logic for the login and register pages
export function AuthForm({ title, buttonText, onSubmit, footer, children }) {
  const { user, isLoading } = useAuth()
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const formData = Object.fromEntries(new FormData(event.currentTarget))
    setErrorMessage('')
    setIsSending(true)

    try {
      await onSubmit(formData)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSending(false)
    }
  }

  if (isLoading) {
    return <p className="p-8 text-center text-slate-600">Loading...</p>
  }

  // Also runs right after a successful login or registration
  if (user) return <Navigate to="/dashboard" replace />

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">{title}</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          {children}
          {errorMessage && (
            <p role="alert" className="text-sm text-red-700">
              {errorMessage}
            </p>
          )}
          <button
            type="submit"
            disabled={isSending}
            className="w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSending ? 'Please wait...' : buttonText}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
      </div>
    </main>
  )
}
