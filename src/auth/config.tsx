import type { FieldConfig } from '../components/fields'
import { AppleIcon, GoogleIcon, MicrosoftIcon } from '../components/icons'
import type { SocialProvider } from '../components/AuthLayout'
import { useUiStore } from '../stores/uiStore'

// Login and register are described as data; the pages just render them.

export const loginSocials: SocialProvider[] = [
  { id: 'google', label: 'Continue with Google', Icon: GoogleIcon },
  { id: 'microsoft', label: 'Sign in with Microsoft', Icon: MicrosoftIcon },
  { id: 'apple', label: 'Sign in with Apple', Icon: AppleIcon },
]

export const registerSocials: SocialProvider[] = [
  { id: 'google', label: 'Continue with Google', Icon: GoogleIcon },
  { id: 'microsoft', label: 'Continue with Microsoft', Icon: MicrosoftIcon },
]

export const loginFields: FieldConfig[] = [
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'username' },
  {
    name: 'password', label: 'Password', type: 'password', required: true, autoComplete: 'current-password',
    after: (
      <a
        href="#"
        className="link forgot"
        onClick={(e) => {
          e.preventDefault()
          useUiStore.getState().showToast('Password reset is not available yet')
        }}
      >
        Forgot password?
      </a>
    ),
  },
  { name: 'rememberMe', label: 'Remember me', type: 'checkbox' },
]

export const registerFields: FieldConfig[] = [
  { name: 'firstName', label: 'First name', type: 'text', required: true, autoComplete: 'given-name' },
  { name: 'lastName', label: 'Last name', type: 'text', required: true, autoComplete: 'family-name' },
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'username' },
  { name: 'password', label: 'Password', type: 'password', required: true, minLength: 8, autoComplete: 'new-password' },
]
