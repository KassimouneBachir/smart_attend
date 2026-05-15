import { create } from 'zustand'
import type { AuthTokens, User } from '@/types'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  setAuth: (user: User, tokens: AuthTokens) => void
  setTokens: (tokens: AuthTokens) => void
  markEnrolled: () => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,

  setAuth: (user, tokens) =>
    set({
      user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      isAuthenticated: true,
    }),

  setTokens: (tokens) =>
    set({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken }),

  markEnrolled: () =>
    set((state) => ({
      user: state.user ? { ...state.user, biometricEnrolled: true } : null,
    })),

  logout: () =>
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),
}))
