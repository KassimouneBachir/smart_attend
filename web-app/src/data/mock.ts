import type { Filiere, AcademicModule, CourseSession, Student } from '@/types'

// ─── Filières ─────────────────────────────────────────────────────────────────
export const MOCK_FILIERES: Filiere[] = [
  { id: 'f1', code: 'GI', nom: 'Génie Informatique', niveau: 'Licence', anneeAcademique: '2025-2026' },
  { id: 'f2', code: 'RT', nom: 'Réseaux & Télécoms',  niveau: 'Licence', anneeAcademique: '2025-2026' },
]

// ─── Modules de l'enseignant connecté ─────────────────────────────────────────
export const MOCK_MODULES: AcademicModule[] = [
  {
    id: 'm1', code: 'POO301', nom: 'Programmation Orientée Objet',
    volumeHoraire: 48, filiere: MOCK_FILIERES[0],
  },
  {
    id: 'm2', code: 'BD302', nom: 'Bases de Données Avancées',
    volumeHoraire: 40, filiere: MOCK_FILIERES[0],
  },
  {
    id: 'm3', code: 'ALG203', nom: 'Algorithmique & Complexité',
    volumeHoraire: 36, filiere: MOCK_FILIERES[1],
  },
]

// ─── Étudiants par module ─────────────────────────────────────────────────────
const makeStudent = (
  id: string, prenom: string, nom: string, cne: string, filiereId: string,
): Student => ({
  id, nom, prenom,
  email: `${prenom.toLowerCase()}.${nom.toLowerCase()}@etu.ac.ma`,
  role: 'ETUDIANT', actif: true, cne,
  filiere: MOCK_FILIERES.find(f => f.id === filiereId),
  biometricEnrolled: Math.random() > 0.3,
})

export const MOCK_STUDENTS: Record<string, Student[]> = {
  m1: [
    makeStudent('s01', 'Youssef',  'Alaoui',    'P135001', 'f1'),
    makeStudent('s02', 'Fatima',   'Benali',     'P135002', 'f1'),
    makeStudent('s03', 'Amine',    'Cherkaoui',  'P135003', 'f1'),
    makeStudent('s04', 'Sara',     'Drissi',     'P135004', 'f1'),
    makeStudent('s05', 'Omar',     'El Fassi',   'P135005', 'f1'),
    makeStudent('s06', 'Nadia',    'Filali',     'P135006', 'f1'),
    makeStudent('s07', 'Khalid',   'Ghazi',      'P135007', 'f1'),
    makeStudent('s08', 'Imane',    'Haddou',     'P135008', 'f1'),
    makeStudent('s09', 'Rachid',   'Idrissi',    'P135009', 'f1'),
    makeStudent('s10', 'Layla',    'Jalil',      'P135010', 'f1'),
    makeStudent('s11', 'Mehdi',    'Karimi',     'P135011', 'f1'),
    makeStudent('s12', 'Zineb',    'Lahlou',     'P135012', 'f1'),
    makeStudent('s13', 'Hamza',    'Moussaoui',  'P135013', 'f1'),
    makeStudent('s14', 'Amira',    'Naji',       'P135014', 'f1'),
    makeStudent('s15', 'Soufiane', 'Ouali',      'P135015', 'f1'),
    makeStudent('s16', 'Hajar',    'Rachidi',    'P135016', 'f1'),
    makeStudent('s17', 'Adil',     'Saidi',      'P135017', 'f1'),
    makeStudent('s18', 'Rim',      'Tahiri',     'P135018', 'f1'),
    makeStudent('s19', 'Karim',    'Youbi',      'P135019', 'f1'),
    makeStudent('s20', 'Houda',    'Ziani',      'P135020', 'f1'),
  ],
  m2: [
    makeStudent('s21', 'Adam',      'Amrani',   'P135021', 'f1'),
    makeStudent('s22', 'Dounia',    'Bakkali',  'P135022', 'f1'),
    makeStudent('s23', 'Ilyas',     'Chraibi',  'P135023', 'f1'),
    makeStudent('s24', 'Safae',     'Diouri',   'P135024', 'f1'),
    makeStudent('s25', 'Tarik',     'Elhaj',    'P135025', 'f1'),
    makeStudent('s26', 'Malak',     'Fatihi',   'P135026', 'f1'),
    makeStudent('s27', 'Ayoub',     'Guessous', 'P135027', 'f1'),
    makeStudent('s28', 'Yasmine',   'Hassani',  'P135028', 'f1'),
    makeStudent('s29', 'Nour',      'Ibrahimi', 'P135029', 'f1'),
    makeStudent('s30', 'Zakaria',   'Jennane',  'P135030', 'f1'),
    makeStudent('s31', 'Rania',     'Kettani',  'P135031', 'f1'),
    makeStudent('s32', 'Othmane',   'Lemniai',  'P135032', 'f1'),
    makeStudent('s33', 'Mariam',    'Mekouar',  'P135033', 'f1'),
    makeStudent('s34', 'Hamid',     'Naciri',   'P135034', 'f1'),
    makeStudent('s35', 'Kawtar',    'Oualim',   'P135035', 'f1'),
    makeStudent('s36', 'Bilal',     'Reguig',   'P135036', 'f1'),
    makeStudent('s37', 'Asmaa',     'Squalli',  'P135037', 'f1'),
  ],
  m3: [
    makeStudent('s38', 'Hicham',   'Abidi',    'P125001', 'f2'),
    makeStudent('s39', 'Ghita',    'Berrada',  'P125002', 'f2'),
    makeStudent('s40', 'Walid',    'Chebbak',  'P125003', 'f2'),
    makeStudent('s41', 'Salma',    'Daoudi',   'P125004', 'f2'),
    makeStudent('s42', 'Jawad',    'Erraji',   'P125005', 'f2'),
    makeStudent('s43', 'Loubna',   'Fakhir',   'P125006', 'f2'),
    makeStudent('s44', 'Yassine',  'Guerraoui','P125007', 'f2'),
    makeStudent('s45', 'Chaimae',  'Hajji',    'P125008', 'f2'),
    makeStudent('s46', 'Ismail',   'Idrissi',  'P125009', 'f2'),
    makeStudent('s47', 'Nihal',    'Jebari',   'P125010', 'f2'),
    makeStudent('s48', 'Anas',     'Kabbaj',   'P125011', 'f2'),
    makeStudent('s49', 'Widad',    'Lamrani',  'P125012', 'f2'),
    makeStudent('s50', 'Fouad',    'Mansouri', 'P125013', 'f2'),
    makeStudent('s51', 'Basma',    'Naoui',    'P125014', 'f2'),
    makeStudent('s52', 'Yousra',   'Ouazzani', 'P125015', 'f2'),
  ],
}

// ─── Séances ──────────────────────────────────────────────────────────────────
const dt = (daysAgo: number, hour = 9): string => {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

export const MOCK_SESSIONS: CourseSession[] = [
  // ── POO301 ──
  {
    id: 'ses1', statut: 'CLOSED',
    module: MOCK_MODULES[0],
    salle: { id: 'r1', nom: 'Amphi A', batiment: 'Bâtiment 1', capacite: 120 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(14, 8), dateFin: dt(14, 10),
  },
  {
    id: 'ses2', statut: 'CLOSED',
    module: MOCK_MODULES[0],
    salle: { id: 'r1', nom: 'Amphi A', batiment: 'Bâtiment 1', capacite: 120 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(10, 8), dateFin: dt(10, 10),
  },
  {
    id: 'ses3', statut: 'CLOSED',
    module: MOCK_MODULES[0],
    salle: { id: 'r2', nom: 'Salle 12', batiment: 'Bâtiment 2', capacite: 40 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(7, 10), dateFin: dt(7, 12),
  },
  {
    id: 'ses4', statut: 'OPEN',
    module: MOCK_MODULES[0],
    salle: { id: 'r1', nom: 'Amphi A', batiment: 'Bâtiment 1', capacite: 120 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(0, 8),
  },
  {
    id: 'ses5', statut: 'PLANNED',
    module: MOCK_MODULES[0],
    salle: { id: 'r2', nom: 'Salle 12', batiment: 'Bâtiment 2', capacite: 40 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(-3, 10),
  },

  // ── BD302 ──
  {
    id: 'ses6', statut: 'CLOSED',
    module: MOCK_MODULES[1],
    salle: { id: 'r3', nom: 'Salle Info 1', batiment: 'Bâtiment 3', capacite: 30 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(12, 14), dateFin: dt(12, 16),
  },
  {
    id: 'ses7', statut: 'CLOSED',
    module: MOCK_MODULES[1],
    salle: { id: 'r3', nom: 'Salle Info 1', batiment: 'Bâtiment 3', capacite: 30 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(8, 14), dateFin: dt(8, 16),
  },
  {
    id: 'ses8', statut: 'CLOSED',
    module: MOCK_MODULES[1],
    salle: { id: 'r3', nom: 'Salle Info 1', batiment: 'Bâtiment 3', capacite: 30 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(5, 14), dateFin: dt(5, 16),
  },
  {
    id: 'ses9', statut: 'PLANNED',
    module: MOCK_MODULES[1],
    salle: { id: 'r3', nom: 'Salle Info 1', batiment: 'Bâtiment 3', capacite: 30 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(-2, 14),
  },
  {
    id: 'ses10', statut: 'PLANNED',
    module: MOCK_MODULES[1],
    salle: { id: 'r4', nom: 'Salle Info 2', batiment: 'Bâtiment 3', capacite: 30 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(-5, 14),
  },

  // ── ALG203 ──
  {
    id: 'ses11', statut: 'CLOSED',
    module: MOCK_MODULES[2],
    salle: { id: 'r5', nom: 'Amphi B', batiment: 'Bâtiment 1', capacite: 150 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(11, 11), dateFin: dt(11, 13),
  },
  {
    id: 'ses12', statut: 'CLOSED',
    module: MOCK_MODULES[2],
    salle: { id: 'r5', nom: 'Amphi B', batiment: 'Bâtiment 1', capacite: 150 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(6, 11), dateFin: dt(6, 13),
  },
  {
    id: 'ses13', statut: 'OPEN',
    module: MOCK_MODULES[2],
    salle: { id: 'r5', nom: 'Amphi B', batiment: 'Bâtiment 1', capacite: 150 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(0, 11),
  },
  {
    id: 'ses14', statut: 'PLANNED',
    module: MOCK_MODULES[2],
    salle: { id: 'r5', nom: 'Amphi B', batiment: 'Bâtiment 1', capacite: 150 },
    enseignant: { id: 'prof1', nom: 'Benali', prenom: 'Dr. Ahmed', email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT', actif: true },
    dateDebut: dt(-4, 11),
  },
]

// ─── Stats par module ─────────────────────────────────────────────────────────
export interface MockModuleStats {
  moduleId: string
  totalSeances: number
  totalEtudiants: number
  tauxMoyen: number
  presencesParEtudiant: { etudiantId: string; nom: string; prenom: string; count: number; taux: number }[]
}

const genStats = (moduleId: string, totalSeances: number): MockModuleStats => {
  const students = MOCK_STUDENTS[moduleId] ?? []
  const presences = students.map(s => {
    const base = moduleId === 'm2' ? 0.72 : moduleId === 'm3' ? 0.81 : 0.85
    const jitter = (Math.random() - 0.5) * 0.3
    const taux = Math.min(100, Math.max(20, Math.round((base + jitter) * 100)))
    return {
      etudiantId: s.id,
      nom: s.nom,
      prenom: s.prenom,
      count: Math.round((taux / 100) * totalSeances),
      taux,
    }
  })
  const tauxMoyen = Math.round(presences.reduce((acc, p) => acc + p.taux, 0) / presences.length)
  return { moduleId, totalSeances, totalEtudiants: students.length, tauxMoyen, presencesParEtudiant: presences }
}

export const MOCK_MODULE_STATS: Record<string, MockModuleStats> = {
  m1: genStats('m1', MOCK_SESSIONS.filter(s => s.module.id === 'm1').length),
  m2: genStats('m2', MOCK_SESSIONS.filter(s => s.module.id === 'm2').length),
  m3: genStats('m3', MOCK_SESSIONS.filter(s => s.module.id === 'm3').length),
}
