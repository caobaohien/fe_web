import { create } from 'zustand'
import type { User } from '../types'

export interface SessionSnapshot {
  accessToken: string
  issuedAt: number
  expiresAt: number
  user: User
  rememberMe: boolean
}

interface AuthState {
  accessToken: string | null
  issuedAt: number | null
  expiresAt: number | null
  user: User | null
  rememberMe: boolean
  /** True while rotating an expired access token via the HttpOnly refresh cookie so guards keep the page mounted. */
  refreshing: boolean
  /** True once the initial session check finished (from sessionStorage or refresh cookie). */
  bootstrapped: boolean
  setSession: (session: SessionSnapshot) => void
  beginRefresh: () => void
  clear: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  issuedAt: null,
  expiresAt: null,
  user: null,
  rememberMe: false,
  refreshing: false,
  bootstrapped: false,
  setSession: (session) => set({ ...session, refreshing: false, bootstrapped: true }),
  beginRefresh: () => set({ accessToken: null, expiresAt: null, refreshing: true }),
  clear: () =>
    set({
      accessToken: null,
      issuedAt: null,
      expiresAt: null,
      user: null,
      rememberMe: false,
      refreshing: false,
      bootstrapped: true,
    }),
}))
