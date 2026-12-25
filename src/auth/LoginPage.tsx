import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { DynamicForm } from '../components/DynamicForm'
import { useLogin } from './hooks'
import { loginFields, loginSocials } from './config'

export default function LoginPage() {
  const login = useLogin()
  const navigate = useNavigate()
  const state = useLocation().state as { from?: string; registered?: boolean } | null

  return (
    <AuthLayout title="Sign in" socials={loginSocials}>
      {state?.registered && <p className="notice">Account created. Please sign in.</p>}
      <DynamicForm
        fields={loginFields}
        submitLabel="Sign in"
        pending={login.isPending}
        error={login.error?.message}
        onSubmit={(v) =>
          login.mutate(
            { email: String(v.email), password: String(v.password), rememberMe: Boolean(v.rememberMe) },
            { onSuccess: () => navigate(state?.from ?? '/', { replace: true }) },
          )
        }
      />
      <p className="switch">
        Do not have an account? <Link to="/register" className="link">Create Account</Link>
      </p>
    </AuthLayout>
  )
}
