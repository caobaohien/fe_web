import { useEffect, type ComponentType, type ReactNode } from 'react'
import { useUiStore } from '../stores/uiStore'

export interface SocialProvider {
  id: string
  label: string
  Icon: ComponentType
}

interface Props {
  title: string
  socials: SocialProvider[]
  children: ReactNode
}

/** Shared card for login & register: title, social buttons, divider, then the page's own form. */
export function AuthLayout({ title, socials, children }: Props) {
  const showToast = useUiStore((s) => s.showToast)

  useEffect(() => {
    document.title = title
  }, [title])

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{title}</h1>
        {socials.map(({ id, label, Icon }) => (
          <button key={id} type="button" className="social" onClick={() => showToast('Social sign-in is not available yet')}>
            <Icon />
            {label}
          </button>
        ))}
        <div className="divider">or</div>
        {children}
      </div>
    </div>
  )
}
