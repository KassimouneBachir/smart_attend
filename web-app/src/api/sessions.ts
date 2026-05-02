import { apiClient } from './client'
import type { CourseSession, Page } from '@/types'

export const sessionsApi = {
  list: (params?: { moduleId?: string; statut?: string }) =>
    apiClient.get<Page<CourseSession>>('/seances', { params }).then((r) => r.data),

  get: (id: string) =>
    apiClient.get<CourseSession>(`/seances/${id}`).then((r) => r.data),

  create: (data: { moduleId: string; salleId?: string; dateDebut: string }) =>
    apiClient.post<CourseSession>('/seances', data).then((r) => r.data),

  open: (id: string) =>
    apiClient.put<CourseSession>(`/seances/${id}/open`).then((r) => r.data),

  close: (id: string) =>
    apiClient.put<CourseSession>(`/seances/${id}/close`).then((r) => r.data),

  exportPdf: (id: string) =>
    apiClient.get(`/seances/${id}/export`, { responseType: 'blob' }).then((r) => r.data),
}
