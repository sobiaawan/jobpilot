import { Link } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm.jsx'
import { FormField } from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.js'

export function LoginPage() {
  const { login } = useAuth()

  return (
    <AuthForm
      title="Log in to JobPilot"
      buttonText="Log in"
      onSubmit={login}
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-medium text-blue-700 underline">
            Create an account
          </Link>
        </>
      }
    >
      <FormField label="Email" name="email" type="email" autoComplete="email" />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
      />
    </AuthForm>
  )
}
