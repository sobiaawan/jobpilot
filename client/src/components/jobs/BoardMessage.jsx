import { useEffect } from 'react'
import { Icon } from '../Icon.jsx'

const SHOW_TIME = 6000 // ms

// Says at the bottom of the screen what happened to a job. An error stays until you close it.
export function BoardMessage({ message, onClose }) {
  const isShort = message && !message.isError

  useEffect(() => {
    if (!isShort) return
    const timer = setTimeout(onClose, SHOW_TIME)
    return () => clearTimeout(timer)
  }, [isShort, message, onClose])

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-6 bottom-6 z-10 flex justify-center"
    >
      {message && (
        <div
          className={`pointer-events-auto flex max-w-2xl items-center gap-3 rounded-md px-4.5 py-3 font-semibold text-white ${message.isError ? 'bg-error' : 'bg-ink'}`}
        >
          <Icon name={message.isError ? 'alert' : 'check'} className="size-5.5" />
          <p className="min-w-0 wrap-break-word">{message.text}</p>
          {message.isError && (
            <button
              type="button"
              onClick={onClose}
              className="ml-2 min-h-11 min-w-11 underline underline-offset-4 outline-white"
            >
              Close
            </button>
          )}
        </div>
      )}
    </div>
  )
}
