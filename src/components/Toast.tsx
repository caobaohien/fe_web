import { useEffect } from 'react'
import { useUiStore } from '../stores/uiStore'

export function Toast() {
  const toast = useUiStore((s) => s.toast)
  const hideToast = useUiStore((s) => s.hideToast)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(hideToast, 3500)
    return () => clearTimeout(timer)
  }, [toast, hideToast])

  return toast ? <div className={`toast toast-${toast.type}`} role="status">{toast.message}</div> : null
}
