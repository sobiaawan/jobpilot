import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const badgeStyles = {
  checking: { text: 'Checking server...', className: 'bg-gray-100 text-gray-700' },
  connected: { text: 'Server connected', className: 'bg-green-100 text-green-800' },
  offline: { text: 'Server offline', className: 'bg-red-100 text-red-800' },
}

// Ask the server if it is running. Returns 'connected' or 'offline'.
async function getServerStatus() {
  try {
    const response = await fetch('/api/health')
    return response.ok ? 'connected' : 'offline'
  } catch {
    return 'offline'
  }
}

export function LandingPage() {
  const [serverStatus, setServerStatus] = useState('checking')

  // The empty [] means: run this once, when the page loads
  useEffect(() => {
    async function checkServer() {
      const status = await getServerStatus()
      setServerStatus(status)
    }

    checkServer()
  }, [])

  const badge = badgeStyles[serverStatus]

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
      <h1 className="text-5xl font-bold text-slate-900">JobPilot</h1>
      <p className="text-lg text-slate-600">
        Your AI job-hunt copilot — coming soon
      </p>
      <div className="flex gap-3">
        <Link
          to="/login"
          className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700"
        >
          Log in
        </Link>
        <Link
          to="/register"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2 font-medium text-slate-700 hover:bg-slate-100"
        >
          Register
        </Link>
      </div>
      <span
        role="status"
        className={`rounded-full px-4 py-1 text-sm font-medium ${badge.className}`}
      >
        {badge.text}
      </span>
    </main>
  )
}
