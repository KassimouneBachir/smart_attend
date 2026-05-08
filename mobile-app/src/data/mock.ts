import type { StudentHistory, AttendanceRecord } from '@/types'

export const MOCK_HISTORY: StudentHistory[] = [
  {
    moduleId: 'demo-m1',
    moduleNom: 'Algorithmique & Structures de Données',
    totalSeances: 18, presences: 16, absences: 2, taux: 88.9, alertActive: false,
  },
  {
    moduleId: 'demo-m2',
    moduleNom: 'Réseaux et Protocoles',
    totalSeances: 14, presences: 10, absences: 4, taux: 71.4, alertActive: false,
  },
  {
    moduleId: 'demo-m3',
    moduleNom: 'Bases de Données Avancées',
    totalSeances: 12, presences: 7, absences: 5, taux: 58.3, alertActive: true,
  },
  {
    moduleId: 'demo-m4',
    moduleNom: 'Développement Web',
    totalSeances: 16, presences: 15, absences: 1, taux: 93.8, alertActive: false,
  },
]

const rec = (
  id: string, moduleNom: string, date: string,
  statut: AttendanceRecord['statut'],
): AttendanceRecord => ({ id, moduleNom, timestamp: date, statut })

export const MOCK_RECORDS_BY_MODULE: Record<string, AttendanceRecord[]> = {
  'demo-m1': [
    rec('r1',  'Algorithmique & Structures de Données', '2024-03-01T08:00:00', 'PRESENT'),
    rec('r2',  'Algorithmique & Structures de Données', '2024-03-08T08:00:00', 'PRESENT'),
    rec('r3',  'Algorithmique & Structures de Données', '2024-03-15T08:00:00', 'ABSENT'),
    rec('r4',  'Algorithmique & Structures de Données', '2024-03-22T08:00:00', 'PRESENT'),
    rec('r5',  'Algorithmique & Structures de Données', '2024-03-29T08:00:00', 'PRESENT'),
  ],
  'demo-m2': [
    rec('r6',  'Réseaux et Protocoles', '2024-03-05T10:00:00', 'PRESENT'),
    rec('r7',  'Réseaux et Protocoles', '2024-03-12T10:00:00', 'ABSENT'),
    rec('r8',  'Réseaux et Protocoles', '2024-03-19T10:00:00', 'PRESENT'),
    rec('r9',  'Réseaux et Protocoles', '2024-03-26T10:00:00', 'ABSENT'),
  ],
  'demo-m3': [
    rec('r10', 'Bases de Données Avancées', '2024-03-06T14:00:00', 'ABSENT'),
    rec('r11', 'Bases de Données Avancées', '2024-03-13T14:00:00', 'PRESENT'),
    rec('r12', 'Bases de Données Avancées', '2024-03-20T14:00:00', 'ABSENT'),
    rec('r13', 'Bases de Données Avancées', '2024-03-27T14:00:00', 'ABSENT'),
  ],
  'demo-m4': [
    rec('r14', 'Développement Web', '2024-03-04T09:00:00', 'PRESENT'),
    rec('r15', 'Développement Web', '2024-03-11T09:00:00', 'PRESENT'),
    rec('r16', 'Développement Web', '2024-03-18T09:00:00', 'PRESENT'),
    rec('r17', 'Développement Web', '2024-03-25T09:00:00', 'PRESENT'),
  ],
}

export const MOCK_ALL_RECORDS: AttendanceRecord[] = [
  ...MOCK_RECORDS_BY_MODULE['demo-m1'],
  ...MOCK_RECORDS_BY_MODULE['demo-m2'],
  ...MOCK_RECORDS_BY_MODULE['demo-m3'],
  ...MOCK_RECORDS_BY_MODULE['demo-m4'],
].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
