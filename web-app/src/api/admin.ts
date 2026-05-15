import { apiClient } from './client'
import type { Teacher, Student, AcademicModule, Filiere, Page } from '@/types'

export interface AdminStats {
  totalEnseignants: number
  totalEtudiants: number
  totalModules: number
  tauxPresenceMoyen: number
}

export interface CreateTeacherRequest {
  nom: string
  prenom: string
  email: string
  password: string
  grade?: string
  departement?: string
}

export interface CreateStudentRequest {
  nom: string
  prenom: string
  email: string
  password: string
  cne: string
  filiereId: string
}

export interface CreateModuleRequest {
  code: string
  nom: string
  volumeHoraire: number
  filiereId: string
  enseignantId?: string
}

export const adminApi = {
  stats: () =>
    apiClient.get<AdminStats>('/admin/stats').then((r) => r.data),

  listTeachers: (search?: string) =>
    apiClient.get<Page<Teacher>>('/admin/enseignants', { params: { search } }).then((r) => r.data),
  createTeacher: (data: CreateTeacherRequest) =>
    apiClient.post<Teacher>('/admin/enseignants', data).then((r) => r.data),
  updateTeacher: (id: string, data: Partial<CreateTeacherRequest>) =>
    apiClient.put<Teacher>(`/admin/enseignants/${id}`, data).then((r) => r.data),
  deleteTeacher: (id: string) =>
    apiClient.delete(`/admin/enseignants/${id}`),

  listStudents: (params?: { search?: string; filiereId?: string }) =>
    apiClient.get<Page<Student>>('/admin/etudiants', { params }).then((r) => r.data),
  createStudent: (data: CreateStudentRequest) =>
    apiClient.post<Student>('/admin/etudiants', data).then((r) => r.data),
  updateStudent: (id: string, data: Partial<CreateStudentRequest>) =>
    apiClient.put<Student>(`/admin/etudiants/${id}`, data).then((r) => r.data),
  deleteStudent: (id: string) =>
    apiClient.delete(`/admin/etudiants/${id}`),

  listModules: (search?: string) =>
    apiClient.get<Page<AcademicModule>>('/admin/modules', { params: { search } }).then((r) => r.data),
  createModule: (data: CreateModuleRequest) =>
    apiClient.post<AcademicModule>('/admin/modules', data).then((r) => r.data),
  updateModule: (id: string, data: Partial<CreateModuleRequest>) =>
    apiClient.put<AcademicModule>(`/admin/modules/${id}`, data).then((r) => r.data),
  deleteModule: (id: string) =>
    apiClient.delete(`/admin/modules/${id}`),

  listFilieres: () =>
    apiClient.get<Filiere[]>('/admin/filieres').then((r) => r.data),
}
