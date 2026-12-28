import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'
import { useForm } from '../hooks/useForm.js'
import { Button } from './Button.jsx'
import { FormField } from './FormField.jsx'
import { Notice } from './Notice.jsx'
import { PageOutline } from './Outline.jsx'
import { PageIntro } from './PageIntro.jsx'

const getChecks = (fields) => Object.fromEntries(fields.map(({ name, check }) => [name, check]))

// The shared layout and logic of the login and register pages.
// "children" is the extra information next to the form.
export function AuthForm({ title, intro, fields, buttonText, sendingText, onSubmit, children }) {
  const { user, isLoading } = useAuth()
  const { formProps, fieldErrors, errorMessage, isSending } = useForm({
    checks: getChecks(fields),
    onSubmit,
  })

  if (isLoading) return <PageOutline />

  // Also runs right after a successful login or registration. A visitor in the demo has no real
  // account yet, so the form is there for them too.
  if (user && !user.isDemo) return <Navigate to="/dashboard" replace />

  return (
    <>
      <PageIntro title={title}>{intro}</PageIntro>
      <div className="main-and-aside mt-11">
        <form {...formProps} className="max-w-lg space-y-5.5">
          {fields.map(({ label, name, type, autoComplete, hint }) => (
            <FormField
              key={name}
              label={label}
              name={name}
              type={type}
              autoComplete={autoComplete}
              hint={hint}
              error={fieldErrors[name]}
              isLocked={isSending}
            />
          ))}
          {errorMessage && <Notice message={errorMessage} />}
          <Button type="submit" disabled={isSending}>
            {isSending ? sendingText : buttonText}
          </Button>
        </form>
        <aside>{children}</aside>
      </div>
    </>
  )
}
