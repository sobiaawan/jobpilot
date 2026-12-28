import { Link } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm.jsx'
import { useAuth } from '../context/AuthContext.js'
import { isEmail, isFilled, isNewPassword } from '../lib/formChecks.js'

const fields = [
  { label: 'Name', name: 'name', autoComplete: 'name', check: isFilled('Name') },
  { label: 'Email', name: 'email', type: 'email', autoComplete: 'email', check: isEmail },
  {
    label: 'Password',
    name: 'password',
    type: 'password',
    autoComplete: 'new-password',
    hint: 'At least 8 characters',
    check: isNewPassword,
  },
]

export function RegisterPage() {
  const { user, register } = useAuth()
  const intro = user?.isDemo
    ? 'Your account starts empty, without the made\u2011up jobs.' // a hyphen that never ends a line
    : 'Then add your resume and check your first job.'

  return (
    <AuthForm
      title="Create your account"
      intro={`${intro} All you need is your resume as a PDF.`}
      fields={fields}
      buttonText="Create account"
      sendingText="Creating your account..."
      onSubmit={register}
    >
      <h2 className="column-title">Already have an account?</h2>
      <Link to="/login" className="mt-3 inline-flex min-h-11 items-center text-link">
        Log in
      </Link>
      <h2 className="mt-9 column-title">What JobPilot saves</h2>
      <p className="mt-5 text-pretty">
        The text of your resume, but not the PDF itself, and every job you check with its result.
      </p>
    </AuthForm>
  )
}
