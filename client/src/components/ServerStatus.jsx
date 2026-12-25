import { useEffect, useState } from 'react'
import { Icon } from './Icon.jsx'

const states = {
  checking: { text: 'Checking the server...' },
  connected: { icon: 'check', text: 'Server connected' },
  offline: {
    icon: 'alert',
    text: "The server isn't answering. Please try again in a few minutes.",
    style: 'font-semibold text-error',
  },
}

async function fetchStatus() {
  try {
    const response = await fetch('/api/health')
    return response.ok ? 'connected' : 'offline'
  } catch {
    return 'offline'
  }
}

export function ServerStatus() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let isCurrent = true

    async function checkServer() {
      const newStatus = await fetchStatus()
      if (isCurrent) setStatus(newStatus)
    }

    checkServer()

    return () => {
      isCurrent = false
    }
  }, [])

  const { icon, text, style = 'text-muted' } = states[status]

  return (
    <p role="status" className={`flex items-center gap-2 text-small ${style}`}>
      {icon && <Icon name={icon} className="size-5" />}
      {text}
    </p>
  )
}
