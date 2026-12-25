import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { DynamicForm } from '../components/DynamicForm'
import { useRegister } from './hooks'
import { registerFields, registerSocials } from './config'

export default function RegisterPage() {
  const register = useRegister()
  const navigate = useNavigate()

  return (
    <AuthLayout title="Create account" socials={registerSocials}>
      <DynamicForm
        fields={registerFields}
        submitLabel="Continue"
        pending={register.isPending}
        error={register.error?.message}
        onSubmit={(v) =>
          register.mutate(
            {
              email: String(v.email), password: String(v.password),
              firstName: String(v.firstName), lastName: String(v.lastName),
            },
            { onSuccess: () => navigate('/login', { replace: true, state: { registered: true } }) },
          )
        }
      />
      <p className="switch">
        Already have an account? <Link to="/login" className="link">Log In</Link>
      </p>
    </AuthLayout>
  )
}
