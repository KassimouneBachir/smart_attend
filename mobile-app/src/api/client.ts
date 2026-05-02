import axios, { type InternalAxiosRequestConfig } from 'axios'
import { storage } from '@/utils/storage'
import { useAuthStore } from '@/store/auth.store'

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8080'

export const apiClient = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await storage.getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let isRefreshing = false
let pendingRequests: Array<(token: string) => void> = []

apiClient.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error)
    }

    original._retry = true

    if (isRefreshing) {
      return new Promise((resolve) => {
        pendingRequests.push((token) => {
          original.headers.Authorization = `Bearer ${token}`
          resolve(apiClient(original))
        })
      })
    }

    isRefreshing = true
    try {
      const refreshToken = await storage.getRefreshToken()
      const { data } = await axios.post(`${BASE_URL}/api/v1/auth/refresh`, { refreshToken })

      await storage.saveTokens(data.tokens)
      useAuthStore.getState().setTokens(data.tokens)
      pendingRequests.forEach((cb) => cb(data.tokens.accessToken))
      pendingRequests = []

      original.headers.Authorization = `Bearer ${data.tokens.accessToken}`
      return apiClient(original)
    } catch {
      await storage.clearTokens()
      useAuthStore.getState().logout()
      return Promise.reject(error)
    } finally {
      isRefreshing = false
    }
  },
)
