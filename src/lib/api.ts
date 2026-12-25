import { endSession, refreshSession, waitForRefresh } from '../auth/session'
import { useAuthStore } from '../stores/authStore'
import { API_BASE } from './env'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function send(path: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  const token = useAuthStore.getState().accessToken
  if (token) headers.set('Authorization', `Bearer ${token}`)
  return fetch(API_BASE + path, { ...init, headers, credentials: 'include' })
}

async function errorMessage(res: Response): Promise<string> {
  try {
    return (await res.json()).detail ?? res.statusText
  } catch {
    return res.statusText || `HTTP ${res.status}`
  }
}

/** JSON fetch with Bearer token; awaits in-flight rotation and refreshes on 401 only when rememberMe is enabled. */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isAuthRoute = path.startsWith('/auth/')
  if (!isAuthRoute) await waitForRefresh()

  let res = await send(path, init)
  if (res.status === 401 && !isAuthRoute) {
    if (useAuthStore.getState().rememberMe && (await refreshSession())) {
      res = await send(path, init)
    } else {
      endSession('Session expired. Please sign in again.')
    }
  }
  if (!res.ok) throw new ApiError(res.status, await errorMessage(res))
  return res.status === 204 ? (undefined as T) : res.json()
}

export const post = <T>(path: string, body?: unknown) =>
  api<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) })
