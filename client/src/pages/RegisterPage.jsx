import { Link } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm.jsx'
import { FormField } from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.js'

export function RegisterPage() {
  const { register } = useAuth()

  return (
    <AuthForm
      title="Create your account"
      buttonText="Register"
      onSubmit={register}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-blue-700 underline">
            Log in
          </Link>
        </>
      }
    >
      <FormField label="Name" name="name" autoComplete="name" maxLength={100} />
      <FormField label="Email" name="email" type="email" autoComplete="email" />
      <FormField
        label="Password (at least 8 characters)"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
      />
    </AuthForm>
  )
}
