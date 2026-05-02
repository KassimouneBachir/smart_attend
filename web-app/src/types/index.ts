// ─── Enums ────────────────────────────────────────────────────────────────────
export type Role = 'ETUDIANT' | 'ENSEIGNANT' | 'ADMIN' | 'CAPTEUR'
export type SessionStatus = 'PLANNED' | 'OPEN' | 'CLOSED'
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' | 'CONTESTED'
export type AttendanceMethod = 'FACIAL_RECOGNITION' | 'MANUAL_TEACHER' | 'MANUAL_ADMIN'

// ─── Entities ────────────────────────────────────────────────────────────────
export interface User {
  id: string
  nom: string
  prenom: string
  email: string
  role: Role
  actif: boolean
}

export interface Student extends User {
  cne: string
  filiere?: Filiere
  biometricEnrolled: boolean
  enrollmentDate?: string
}

export interface Teacher extends User {
  grade?: string
  departement?: string
}

export interface Filiere {
  id: string
  code: string
  nom: string
  niveau?: string
  anneeAcademique?: string
}

export interface AcademicModule {
  id: string
  code: string
  nom: string
  volumeHoraire: number
  filiere: Filiere
  enseignant?: Teacher
}

export interface Room {
  id: string
  nom: string
  batiment?: string
  capacite?: number
}

export interface CourseSession {
  id: string
  module: AcademicModule
  salle?: Room
  enseignant: Teacher
  dateDebut: string
  dateFin?: string
  statut: SessionStatus
}

export interface Attendance {
  id: string
  seance: CourseSession
  etudiant: Student
  timestamp: string
  methode: AttendanceMethod
  statut: AttendanceStatus
  confianceScore?: number
  teacherNote?: string
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  tokens: AuthTokens
  user: User
}

// ─── API helpers ──────────────────────────────────────────────────────────────
export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

export interface ApiError {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
}

// ─── Stats ────────────────────────────────────────────────────────────────────
export interface ModuleStats {
  moduleId: string
  moduleNom: string
  totalSeances: number
  totalEtudiants: number
  presences: { etudiantId: string; nom: string; prenom: string; count: number; taux: number }[]
}

export interface StudentHistory {
  moduleId: string
  moduleNom: string
  totalSeances: number
  presences: number
  absences: number
  taux: number
  alertActive: boolean
}

// ─── WebSocket ────────────────────────────────────────────────────────────────
export interface LiveAttendanceEvent {
  type: 'PRESENCE_ADDED' | 'PRESENCE_UPDATED' | 'SESSION_CLOSED'
  attendance?: Attendance
  seanceId: string
}
