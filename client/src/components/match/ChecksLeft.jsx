// How many jobs the user can still check today
export function ChecksLeft({ usage }) {
  return (
    <p className="text-small text-muted">
      <strong className="font-bold text-ink">
        {usage.left} of {usage.limit}
      </strong>{' '}
      checks left today
    </p>
  )
}
