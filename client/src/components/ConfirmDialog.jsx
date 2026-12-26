import { useEffect, useId, useRef } from 'react'
import { Button } from './Button.jsx'

// A question on top of the page, for a step that can't be undone. Only show it while the user
// has to answer. Esc means no, and the safe answer gets the focus. While "isBusy", it stays open.
export function ConfirmDialog({ title, children, yes, no, onYes, onNo, isBusy = false }) {
  const dialog = useRef(null)
  const id = useId()

  useEffect(() => {
    if (dialog.current.open) return
    dialog.current.showModal()
    dialog.current.querySelector('[data-safe-answer]').focus()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onCancel={(event) => isBusy && event.preventDefault()}
      onClose={onNo}
      className="m-auto w-[calc(100%-2rem)] max-w-[32.5rem] rounded-lg bg-white p-6 text-ink backdrop:bg-ink/55 sm:p-8"
    >
      <h2 id={`${id}-title`} className="text-section">
        {title}
      </h2>
      <div id={`${id}-text`} className="mt-3.5 space-y-5 text-balance wrap-break-word">
        {children}
      </div>
      <div className="mt-6.5 flex flex-wrap gap-3">
        <Button kind="danger" disabled={isBusy} onClick={onYes}>
          {yes}
        </Button>
        {/* Closing the dialog ourselves returns the focus to where it was. Then onClose runs. */}
        <Button
          kind="quiet"
          disabled={isBusy}
          data-safe-answer
          onClick={() => dialog.current.close()}
        >
          {no}
        </Button>
      </div>
    </dialog>
  )
}
