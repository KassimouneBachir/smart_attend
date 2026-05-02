// Les mêmes types que le web — miroir du backend
export type Role = 'ETUDIANT' | 'ENSEIGNANT' | 'ADMIN' | 'CAPTEUR'
export type SessionStatus = 'PLANNED' | 'OPEN' | 'CLOSED'
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' | 'CONTESTED'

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
  filiere: Filiere
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface AuthResponse {
  tokens: AuthTokens
  user: User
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

export interface AttendanceRecord {
  id: string
  moduleNom: string
  timestamp: string
  statut: AttendanceStatus
}
