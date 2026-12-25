import { useScrollIntoView } from '../hooks/useScrollIntoView.js'
import { Icon } from './Icon.jsx'

const kinds = {
  error: { icon: 'alert', role: 'alert', style: 'border-error', iconStyle: 'text-error' },
  limit: { icon: 'clock', role: 'status', style: 'border-ink', iconStyle: '' },
  success: { icon: 'check', role: 'status', style: 'border-ink', iconStyle: '' },
}

// The first sentence says what happened. The rest says what to do.
function splitMessage(message) {
  const end = message.indexOf('. ')
  return end === -1 ? [message, ''] : [message.slice(0, end + 1), message.slice(end + 2)]
}

export function Notice({ kind = 'error', message }) {
  const { icon, role, style, iconStyle } = kinds[kind]
  const [whatHappened, whatToDo] = splitMessage(message)
  const ref = useScrollIntoView(kind === 'error')

  return (
    <div
      ref={ref}
      role={role}
      className={`flex scroll-my-6 gap-3.5 rounded-md border-2 px-4.5 py-4 ${style}`}
    >
      <Icon name={icon} className={`mt-px size-6 ${iconStyle}`} />
      <p className="min-w-0 text-pretty wrap-break-word">
        <strong className="block font-bold">{whatHappened}</strong>
        {whatToDo}
      </p>
    </div>
  )
}
