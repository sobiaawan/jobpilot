import { Link } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm.jsx'
import { useAuth } from '../context/AuthContext.js'
import { isEmail, isFilled } from '../lib/formChecks.js'

const fields = [
  { label: 'Email', name: 'email', type: 'email', autoComplete: 'email', check: isEmail },
  {
    label: 'Password',
    name: 'password',
    type: 'password',
    autoComplete: 'current-password',
    check: isFilled('Password'),
  },
]

export function LoginPage() {
  const { login } = useAuth()

  return (
    <AuthForm
      title="Log in"
      intro="Good to see you again. Your resume and your saved jobs are waiting."
      fields={fields}
      buttonText="Log in"
      sendingText="Logging in..."
      onSubmit={login}
    >
      <h2 className="column-title">New here?</h2>
      <p className="mt-5 text-pretty">
        Create an account, add your resume and check your first job.
      </p>
      <Link to="/register" className="mt-1 inline-flex min-h-11 items-center text-link">
        Create an account
      </Link>
    </AuthForm>
  )
}
