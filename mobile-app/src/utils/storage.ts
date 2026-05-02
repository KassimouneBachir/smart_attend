import * as SecureStore from 'expo-secure-store'
import type { AuthTokens } from '@/types'

const KEYS = {
  ACCESS_TOKEN: 'sa_access_token',
  REFRESH_TOKEN: 'sa_refresh_token',
} as const

export const storage = {
  saveTokens: async (tokens: AuthTokens) => {
    await SecureStore.setItemAsync(KEYS.ACCESS_TOKEN, tokens.accessToken)
    await SecureStore.setItemAsync(KEYS.REFRESH_TOKEN, tokens.refreshToken)
  },

  getAccessToken: () => SecureStore.getItemAsync(KEYS.ACCESS_TOKEN),

  getRefreshToken: () => SecureStore.getItemAsync(KEYS.REFRESH_TOKEN),

  clearTokens: async () => {
    await SecureStore.deleteItemAsync(KEYS.ACCESS_TOKEN)
    await SecureStore.deleteItemAsync(KEYS.REFRESH_TOKEN)
  },
}
