import { useEffect, useState } from 'react'
import { useScrollIntoView } from '../../hooks/useScrollIntoView.js'

// We can't know the real progress, so there is no progress bar. We say what is true instead.
const messages = [
  {
    afterSeconds: 0,
    title: 'Comparing your resume with this job.',
    text: 'This usually takes about 10 seconds.',
  },
  { afterSeconds: 15, title: 'Still working.', text: 'Long job posts take more time.' },
  {
    afterSeconds: 25,
    title: 'This is taking longer than usual.',
    text: "If the first AI doesn't answer, JobPilot asks a second one. It all takes less than a minute.",
  },
]

export function WaitingMessage() {
  const [message, setMessage] = useState(messages[0])
  const ref = useScrollIntoView()

  useEffect(() => {
    const timers = messages
      .slice(1)
      .map((next) => setTimeout(() => setMessage(next), next.afterSeconds * 1000))
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div ref={ref} className="scroll-my-6">
      <p className="text-lead leading-snug font-bold text-pretty">{message.title}</p>
      <p className="text-small text-pretty text-muted">{message.text}</p>
    </div>
  )
}
