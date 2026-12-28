import { API_BASE } from '../lib/env'
import { queryClient } from '../lib/queryClient'
import { useAuthStore, type SessionSnapshot } from '../stores/authStore'
import { useUiStore } from '../stores/uiStore'
import type { AuthResponse } from '../types'

const STORAGE_KEY = 'auth_session'
const LOGOUT_AT_KEY = 'auth_logout_at'

let inflight: Promise<boolean> | null = null
let expiryTimer: ReturnType<typeof setTimeout> | null = null
let sessionVersion = 0
let bootstrappedOnce = false

function readLogoutAt(): number {
  try {
    const raw = localStorage.getItem(LOGOUT_AT_KEY)
    const ts = raw ? Number(raw) : 0
    return Number.isFinite(ts) ? ts : 0
  } catch {
    return 0
  }
}

function markLoggedOut(): void {
  try {
    const ts = Math.max(Date.now(), readLogoutAt() + 1)
    localStorage.setItem(LOGOUT_AT_KEY, String(ts))
  } catch {
    // Ignore storage errors.
  }
}

function isRevokedByLogout(issuedAt: number): boolean {
  return issuedAt <= readLogoutAt()
}

function readStored(): SessionSnapshot | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SessionSnapshot>
    if (
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.issuedAt !== 'number' ||
      typeof parsed.expiresAt !== 'number' ||
      !parsed.user
    ) {
      return null
    }
    return {
      accessToken: parsed.accessToken,
      issuedAt: parsed.issuedAt,
      expiresAt: parsed.expiresAt,
      user: parsed.user,
      rememberMe: Boolean(parsed.rememberMe),
    }
  } catch {
    return null
  }
}

function writeStored(session: SessionSnapshot): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Ignore storage quota/privacy errors; RAM state still works.
  }
}

function removeStored(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage errors.
  }
}

function parseJwtExpMs(token: string): number | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const exp = (JSON.parse(json) as { exp?: unknown }).exp
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

function computeExpiresAt(data: AuthResponse): number {
  if (typeof data.expiresIn === 'number' && data.expiresIn > 0) {
    return Date.now() + data.expiresIn * 1000
  }
  return parseJwtExpMs(data.accessToken) ?? Date.now() + 15 * 60_000
}

function clearTimer(): void {
  if (expiryTimer !== null) {
    clearTimeout(expiryTimer)
    expiryTimer = null
  }
}

function scheduleExpiry(expiresAt: number): void {
  clearTimer()
  const delay = Math.max(0, expiresAt - Date.now())
  expiryTimer = setTimeout(() => {
    expiryTimer = null
    void handleTokenExpired()
  }, delay)
}

async function handleTokenExpired(): Promise<void> {
  const { rememberMe, accessToken, expiresAt } = useAuthStore.getState()
  if (!accessToken || expiresAt === null) return
  if (Date.now() < expiresAt) {
    scheduleExpiry(expiresAt)
    return
  }

  clearTimer()
  removeStored()

  if (!rememberMe) {
    endSession('Session expired. Please sign in again.')
    return
  }

  // Clear expired access token from RAM immediately, then rotate via HttpOnly refresh cookie.
  useAuthStore.getState().beginRefresh()
  const ok = await refreshSession()
  if (!ok) {
    endSession('Session expired. Please sign in again.')
  }
}

/** Stores a freshly issued session in RAM + sessionStorage (survives F5 without refreshing) and arms the expiry timer. */
export function establishSession(data: AuthResponse, rememberMe: boolean): void {
  sessionVersion += 1
  const session: SessionSnapshot = {
    accessToken: data.accessToken,
    issuedAt: Math.max(Date.now(), readLogoutAt() + 1),
    expiresAt: computeExpiresAt(data),
    user: data.user,
    rememberMe,
  }
  writeStored(session)
  useAuthStore.getState().setSession(session)
  scheduleExpiry(session.expiresAt)
}

/** Clears RAM + sessionStorage + cache + timer, forcing a fresh login. */
export function endSession(notice?: string): void {
  sessionVersion += 1
  clearTimer()
  removeStored()
  useAuthStore.getState().clear()
  queryClient.clear()
  if (notice) {
    useUiStore.getState().showToast(notice, 'info')
  }
}

/** Explicit user logout: broadcasts a logout timestamp via localStorage so all other tabs also log out immediately and on F5. */
export function logoutSession(): void {
  markLoggedOut()
  endSession()
}

/**
 * Restores an unexpired session from sessionStorage on F5 WITHOUT calling /auth/refresh.
 * Invalidates immediately if any other tab logged out since this session was issued.
 */
export async function bootstrapSession(): Promise<boolean> {
  if (bootstrappedOnce) return Boolean(useAuthStore.getState().accessToken)
  bootstrappedOnce = true

  const stored = readStored()
  if (stored) {
    if (isRevokedByLogout(stored.issuedAt)) {
      endSession()
      return false
    }
    if (Date.now() < stored.expiresAt) {
      useAuthStore.getState().setSession(stored)
      scheduleExpiry(stored.expiresAt)
      return true
    }
    removeStored()
    if (!stored.rememberMe) {
      endSession()
      return false
    }
    return refreshSession()
  }
  return refreshSession()
}

/** Syncs cross-tab logout events and re-checks expiration when returning to a sleeping/throttled tab. */
export function startSessionWatchers(): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== LOGOUT_AT_KEY) return
    const { issuedAt } = useAuthStore.getState()
    if (issuedAt !== null && isRevokedByLogout(issuedAt)) {
      endSession()
    }
  }
  const onVisible = () => {
    if (document.visibilityState !== 'visible') return
    const { accessToken, issuedAt, expiresAt } = useAuthStore.getState()
    if (issuedAt !== null && isRevokedByLogout(issuedAt)) {
      endSession()
      return
    }
    if (!accessToken || expiresAt === null) return
    if (Date.now() >= expiresAt) {
      void handleTokenExpired()
    } else {
      scheduleExpiry(expiresAt)
    }
  }
  window.addEventListener('storage', onStorage)
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    window.removeEventListener('storage', onStorage)
    document.removeEventListener('visibilitychange', onVisible)
  }
}

/** Awaits any in-progress token rotation so concurrent API requests pick up the new access token. */
export async function waitForRefresh(): Promise<void> {
  if (inflight) await inflight
}

/**
 * Exchanges the HttpOnly refresh cookie for a new access token + rotated refresh token.
 * Single-flight on purpose: refresh tokens are single-use (rotation + reuse detection on the server).
 */
export function refreshSession(): Promise<boolean> {
  inflight ??= doRefresh().finally(() => {
    inflight = null
  })
  return inflight
}

async function doRefresh(): Promise<boolean> {
  const version = sessionVersion
  const state = useAuthStore.getState()
  if (state.accessToken) {
    removeStored()
    state.beginRefresh()
  }
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, { method: 'POST', credentials: 'include' })
    if (!res.ok) throw new Error('refresh failed')
    const data: AuthResponse = await res.json()
    if (version !== sessionVersion) return false
    establishSession(data, true)
    return true
  } catch {
    if (version === sessionVersion) {
      clearTimer()
      removeStored()
      useAuthStore.getState().clear()
    }
    return false
  }
}
