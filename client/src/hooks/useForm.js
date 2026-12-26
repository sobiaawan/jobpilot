import { useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '../api/client.js'
import { findErrors } from '../lib/formChecks.js'

// The shared logic of every form: check the fields, send them, and keep the messages.
// "checks" has one check for each field name, see lib/formChecks.js.
export function useForm({ checks, onSubmit }) {
  const formRef = useRef(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  // If a field is wrong, take the user there
  useEffect(() => {
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [fieldErrors])

  // A disabled button loses the focus. After an error, give it back, so Enter tries again.
  useEffect(() => {
    if (!errorMessage || document.activeElement !== document.body) return
    formRef.current.querySelector('[type="submit"]').focus()
  }, [errorMessage])

  async function handleSubmit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const errors = findErrors(event.currentTarget, checks)
    setFieldErrors(errors)
    setErrorMessage('')
    if (Object.keys(errors).length > 0) return

    setIsSending(true)
    try {
      await onSubmit(values)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSending(false)
    }
  }

  const formProps = { ref: formRef, onSubmit: handleSubmit, noValidate: true }
  return { formProps, fieldErrors, errorMessage, isSending }
}
