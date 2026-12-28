import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.js'
import { useForm } from '../../hooks/useForm.js'
import { Button, ButtonLink, ButtonRow } from '../Button.jsx'
import { Notice } from '../Notice.jsx'

// Opens a new demo with one click. "children" is a note below the buttons.
export function StartDemo({ buttonText, children }) {
  const { startDemo } = useAuth()
  const navigate = useNavigate()
  const isStillHere = useRef(false)

  useEffect(() => {
    isStillHere.current = true
    return () => {
      isStillHere.current = false
    }
  }, [])

  // Someone who opens another page while the demo starts, such as the sign-up, stays there.
  // "flushSync" shows the new demo and its dashboard at once. Without it, the page of the old
  // demo comes back for a moment.
  async function openDemo() {
    await startDemo()
    if (isStillHere.current) navigate('/dashboard', { flushSync: true })
  }

  const { formProps, errorMessage, isSending } = useForm({ checks: {}, onSubmit: openDemo })

  return (
    <form {...formProps}>
      <ButtonRow>
        <Button type="submit" disabled={isSending}>
          {isSending ? 'Opening the demo...' : buttonText}
        </Button>
        <ButtonLink to="/register" kind="quiet">
          Create your account
        </ButtonLink>
      </ButtonRow>
      {errorMessage ? (
        <div className="mt-5 max-w-2xl">
          <Notice message={errorMessage} />
        </div>
      ) : (
        children
      )}
    </form>
  )
}
