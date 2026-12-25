import { Button } from './Button.jsx'
import { Notice } from './Notice.jsx'

// For a page that couldn't load its data
export function LoadError({ message, onRetry }) {
  return (
    <div className="mt-10 max-w-2xl space-y-6">
      <Notice message={message} />
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}
