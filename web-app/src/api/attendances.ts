import { apiClient } from './client'
import type { Attendance, ModuleStats, StudentHistory } from '@/types'

export const attendancesApi = {
  bySession: (seanceId: string) =>
    apiClient.get<Attendance[]>(`/seances/${seanceId}/presences`).then((r) => r.data),

  addManual: (seanceId: string, data: { etudiantId: string; note?: string }) =>
    apiClient.post<Attendance>(`/seances/${seanceId}/presences`, data).then((r) => r.data),

  updateStatus: (presenceId: string, data: { statut: string; note?: string }) =>
    apiClient.put<Attendance>(`/presences/${presenceId}`, data).then((r) => r.data),

  moduleStats: (moduleId: string) =>
    apiClient.get<ModuleStats>(`/modules/${moduleId}/stats`).then((r) => r.data),

  studentHistory: (etudiantId: string) =>
    apiClient.get<StudentHistory[]>(`/etudiants/${etudiantId}/historique`).then((r) => r.data),
}
