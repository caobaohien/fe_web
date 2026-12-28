import { useMutation } from '@tanstack/react-query'
import { post } from '../lib/api'
import type { AuthResponse, User } from '../types'
import { establishSession, logoutSession } from './session'

export function useLogin() {
  return useMutation({
    mutationFn: (body: { email: string; password: string; rememberMe: boolean }) =>
      post<AuthResponse>('/auth/login', body),
    onSuccess: (data, variables) => establishSession(data, variables.rememberMe),
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: (body: { email: string; password: string; firstName: string; lastName: string }) =>
      post<User>('/auth/register', body),
  })
}

export function useLogout() {
  return useMutation({
    mutationFn: () => post<void>('/auth/logout'),
    onSettled: () => logoutSession(),
  })
}
