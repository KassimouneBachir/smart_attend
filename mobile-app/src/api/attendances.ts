import { apiClient } from './client'
import type { StudentHistory, AttendanceRecord } from '@/types'

export const attendancesApi = {
  myHistory: (etudiantId: string) =>
    apiClient.get<StudentHistory[]>(`/etudiants/${etudiantId}/historique`).then((r) => r.data),

  myRecords: (etudiantId: string, moduleId?: string) =>
    apiClient
      .get<AttendanceRecord[]>(`/etudiants/${etudiantId}/presences`, { params: { moduleId } })
      .then((r) => r.data),
}
