import { useState } from 'react'
import {
  Users, BookOpen, GraduationCap, Plus, Edit, Trash2, BarChart3,
  Search, Shield, AlertTriangle, CheckCircle2, X
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'
import { useQuery, useMutation } from '@tanstack/react-query'
import {
  type CreateTeacherRequest,
  type CreateStudentRequest,
  type CreateModuleRequest,
} from '@/api/admin'
import type { Teacher, Student, AcademicModule, Filiere } from '@/types'
import {
  MOCK_TEACHERS, MOCK_ALL_STUDENTS, MOCK_ALL_MODULES,
  MOCK_FILIERES, MOCK_ADMIN_STATS, mkPage,
} from '@/data/mock'

const DEPT_COLORS: Record<string, string> = {
  'Génie Informatique': '#3b82f6',
  'Réseaux': '#10b981',
  'Systèmes': '#f59e0b',
  'Intelligence Artificielle': '#C8960C',
  'Mathématiques': '#ef4444',
}

type DialogMode = 'add' | 'edit'
type EntityType = 'teacher' | 'module' | 'student'

const emptyTeacher = (): CreateTeacherRequest => ({
  nom: '', prenom: '', email: '', grade: '', departement: '',
})
const emptyModule = (): CreateModuleRequest => ({
  code: '', nom: '', volumeHoraire: 0, filiereId: '', enseignantId: '',
})
const emptyStudent = (): CreateStudentRequest => ({
  nom: '', prenom: '', email: '', cne: '', filiereId: '',
})

// ─── Custom Tooltip for charts ────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ color: entry.color || entry.payload.fill }} className="chart-tooltip-value">
          {entry.name}: <strong>{entry.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function AdminDashboardPage() {
  const [currentTab, setCurrentTab] = useState(0)
  const [searchTeacher, setSearchTeacher] = useState('')
  const [searchModule, setSearchModule] = useState('')
  const [searchStudent, setSearchStudent] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<DialogMode>('add')
  const [dialogType, setDialogType] = useState<EntityType>('teacher')
  const [editId, setEditId] = useState<string | null>(null)

  const [teacherForm, setTeacherForm] = useState(emptyTeacher())
  const [moduleForm, setModuleForm] = useState(emptyModule())
  const [studentForm, setStudentForm] = useState(emptyStudent())

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean; type: EntityType; id: string; name: string
  }>({ open: false, type: 'teacher', id: '', name: '' })

  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null)
  const showSnack = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  // Queries — données mock (à remplacer par adminApi.xxx quand le backend est prêt)
  const { data: teachersPage } = useQuery({
    queryKey: ['admin', 'teachers', searchTeacher],
    queryFn: () => {
      const q = searchTeacher.toLowerCase()
      const list = q
        ? MOCK_TEACHERS.filter(t =>
            `${t.prenom} ${t.nom} ${t.email} ${t.departement ?? ''}`.toLowerCase().includes(q))
        : MOCK_TEACHERS
      return Promise.resolve(mkPage(list))
    },
    staleTime: Infinity,
  })
  const { data: studentsPage } = useQuery({
    queryKey: ['admin', 'students', searchStudent],
    queryFn: () => {
      const q = searchStudent.toLowerCase()
      const list = q
        ? MOCK_ALL_STUDENTS.filter(s =>
            `${s.prenom} ${s.nom} ${s.cne} ${s.email}`.toLowerCase().includes(q))
        : MOCK_ALL_STUDENTS
      return Promise.resolve(mkPage(list))
    },
    staleTime: Infinity,
  })
  const { data: modulesPage } = useQuery({
    queryKey: ['admin', 'modules', searchModule],
    queryFn: () => {
      const q = searchModule.toLowerCase()
      const list = q
        ? MOCK_ALL_MODULES.filter(m =>
            `${m.code} ${m.nom}`.toLowerCase().includes(q))
        : MOCK_ALL_MODULES
      return Promise.resolve(mkPage(list))
    },
    staleTime: Infinity,
  })
  const { data: filieres = [] } = useQuery<Filiere[]>({
    queryKey: ['admin', 'filieres'],
    queryFn: () => Promise.resolve(MOCK_FILIERES),
    staleTime: Infinity,
  })
  const { data: stats } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => Promise.resolve(MOCK_ADMIN_STATS),
    staleTime: Infinity,
  })

  const teachers: Teacher[] = teachersPage?.content ?? []
  const students: Student[] = studentsPage?.content ?? []
  const modules: AcademicModule[] = modulesPage?.content ?? []

  // Mutations — mock (opérations simulées, à remplacer par adminApi quand le backend est prêt)
  const createTeacher = useMutation({
    mutationFn: (_d: CreateTeacherRequest) => Promise.resolve({} as Teacher),
    onSuccess: () => showSnack('Enseignant ajouté'),
    onError: () => showSnack('Erreur lors de la création', 'error'),
  })
  const updateTeacher = useMutation({
    mutationFn: (_p: { id: string; data: Partial<CreateTeacherRequest> }) => Promise.resolve({} as Teacher),
    onSuccess: () => showSnack('Enseignant modifié'),
    onError: () => showSnack('Erreur de modification', 'error'),
  })
  const deleteTeacher = useMutation({
    mutationFn: (_id: string) => Promise.resolve(),
    onSuccess: () => showSnack('Enseignant supprimé'),
    onError: () => showSnack('Erreur de suppression', 'error'),
  })

  const createModule = useMutation({
    mutationFn: (_d: CreateModuleRequest) => Promise.resolve({} as AcademicModule),
    onSuccess: () => showSnack('Module ajouté'),
    onError: () => showSnack('Erreur de création', 'error'),
  })
  const updateModule = useMutation({
    mutationFn: (_p: { id: string; data: Partial<CreateModuleRequest> }) => Promise.resolve({} as AcademicModule),
    onSuccess: () => showSnack('Module modifié'),
    onError: () => showSnack('Erreur de modification', 'error'),
  })
  const deleteModule = useMutation({
    mutationFn: (_id: string) => Promise.resolve(),
    onSuccess: () => showSnack('Module supprimé'),
    onError: () => showSnack('Erreur de suppression', 'error'),
  })

  const createStudent = useMutation({
    mutationFn: (_d: CreateStudentRequest) => Promise.resolve({} as Student),
    onSuccess: () => showSnack('Étudiant ajouté'),
    onError: () => showSnack('Erreur de création', 'error'),
  })
  const updateStudent = useMutation({
    mutationFn: (_p: { id: string; data: Partial<CreateStudentRequest> }) => Promise.resolve({} as Student),
    onSuccess: () => showSnack('Étudiant modifié'),
    onError: () => showSnack('Erreur de modification', 'error'),
  })
  const deleteStudent = useMutation({
    mutationFn: (_id: string) => Promise.resolve(),
    onSuccess: () => showSnack('Étudiant supprimé'),
    onError: () => showSnack('Erreur de suppression', 'error'),
  })

  const openAddDialog = (type: EntityType) => {
    setDialogMode('add'); setDialogType(type); setEditId(null)
    if (type === 'teacher') setTeacherForm(emptyTeacher())
    if (type === 'module') setModuleForm(emptyModule())
    if (type === 'student') setStudentForm(emptyStudent())
    setDialogOpen(true)
  }

  const openEditTeacher = (t: Teacher) => {
    setDialogMode('edit'); setDialogType('teacher'); setEditId(t.id)
    setTeacherForm({ nom: t.nom, prenom: t.prenom, email: t.email, grade: t.grade || '', departement: t.departement || '' })
    setDialogOpen(true)
  }
  const openEditModule = (m: AcademicModule) => {
    setDialogMode('edit'); setDialogType('module'); setEditId(m.id)
    setModuleForm({ code: m.code, nom: m.nom, volumeHoraire: m.volumeHoraire, filiereId: m.filiere.id, enseignantId: m.enseignant?.id || '' })
    setDialogOpen(true)
  }
  const openEditStudent = (s: Student) => {
    setDialogMode('edit'); setDialogType('student'); setEditId(s.id)
    setStudentForm({ nom: s.nom, prenom: s.prenom, email: s.email, cne: s.cne, filiereId: s.filiere?.id || '' })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (dialogType === 'teacher') {
      if (!teacherForm.nom || !teacherForm.email) return
      if (dialogMode === 'add') createTeacher.mutate(teacherForm)
      else if (editId) updateTeacher.mutate({ id: editId, data: teacherForm })
    } else if (dialogType === 'module') {
      if (!moduleForm.code || !moduleForm.nom) return
      if (dialogMode === 'add') createModule.mutate(moduleForm)
      else if (editId) updateModule.mutate({ id: editId, data: moduleForm })
    } else {
      if (!studentForm.cne || !studentForm.nom) return
      if (dialogMode === 'add') createStudent.mutate(studentForm)
      else if (editId) updateStudent.mutate({ id: editId, data: studentForm })
    }
    setDialogOpen(false)
  }

  const handleConfirmDelete = () => {
    if (deleteDialog.type === 'teacher') deleteTeacher.mutate(deleteDialog.id)
    else if (deleteDialog.type === 'module') deleteModule.mutate(deleteDialog.id)
    else deleteStudent.mutate(deleteDialog.id)
    setDeleteDialog((d) => ({ ...d, open: false }))
  }

  // Charts et stats globaux — toujours calculés sur la totalité des données, pas sur la recherche filtrée
  const deptData = Object.entries(
    MOCK_TEACHERS.reduce<Record<string, number>>((acc, t) => {
      const dept = t.departement || 'Autre'
      acc[dept] = (acc[dept] || 0) + 1
      return acc
    }, {})
  ).map(([name, value]) => ({ name: name.split(' ').slice(-1)[0], value, color: DEPT_COLORS[name] || '#6b7280' }))

  const filiereStats = MOCK_FILIERES.slice(0, 5).map((f) => ({
    filiere: f.code,
    students: MOCK_ALL_STUDENTS.filter((s) => s.filiere?.id === f.id).length,
  }))

  const globalStats = [
    { label: 'Enseignants', value: stats?.totalEnseignants ?? MOCK_ADMIN_STATS.totalEnseignants, icon: GraduationCap, color: '#0B1F4B', bg: '#e8edf5' },
    { label: 'Modules',     value: stats?.totalModules     ?? MOCK_ADMIN_STATS.totalModules,     icon: BookOpen,     color: '#3b82f6', bg: '#dbeafe' },
    { label: 'Étudiants',   value: stats?.totalEtudiants   ?? MOCK_ADMIN_STATS.totalEtudiants,   icon: Users,        color: '#10b981', bg: '#d1fae5' },
    { label: 'Taux Moyen',  value: stats ? `${Math.round(stats.tauxPresenceMoyen)}%` : '—',      icon: BarChart3,    color: '#C8960C', bg: '#fdf3d8' },
  ]

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        .db-root { font-family: 'DM Sans', sans-serif; background: #f6f7fb; min-height: 100vh; color: #1a1f36; }

        /* ── Hero Banner ── */
        .db-hero {
          background: linear-gradient(135deg, #071530 0%, #0B1F4B 60%, #1a3a7c 100%);
          padding: 32px 32px 56px; position: relative; overflow: hidden;
        }
        .db-hero::before {
          content: ''; position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 80% at 80% 20%, rgba(200,150,12,0.12) 0%, transparent 60%);
          pointer-events: none;
        }
        .db-hero-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; gap: 20px; position: relative; z-index: 1; }
        .db-avatar {
          width: 88px; height: 88px; border-radius: 50%; border: 3px solid rgba(255,255,255,0.3);
          background: rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: center;
          color: #fff; box-shadow: 0 8px 32px rgba(0,0,0,0.25); flex-shrink: 0;
        }
        .db-hero-name { font-family: 'Syne', sans-serif; font-size: 1.5rem; font-weight: 700; color: #fff; margin: 0; }
        .db-hero-sub { font-size: 0.875rem; color: rgba(255,255,255,0.65); margin: 2px 0 0; font-weight: 400; }
        .db-hero-date { font-size: 0.78rem; color: rgba(255,255,255,0.45); display: flex; align-items: center; gap: 6px; margin-top: 8px; }

        .db-content { max-width: 1200px; margin: -28px auto 0; padding: 0 24px 48px; position: relative; z-index: 2; }

        /* ── Stats Grid ── */
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
        @media (max-width: 900px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 480px) { .stats-grid { grid-template-columns: 1fr 1fr; } }
        .stat-card {
          background: #fff; border-radius: 16px; padding: 20px; border: 1px solid rgba(0,0,0,0.05);
          box-shadow: 0 2px 12px rgba(0,0,0,0.04); display: flex; align-items: center; justify-content: space-between;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
        .stat-label { font-size: 0.75rem; font-weight: 500; color: #6b7280; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 4px; }
        .stat-value { font-family: 'Syne', sans-serif; font-size: 2rem; font-weight: 800; line-height: 1; }
        .stat-icon-wrap { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

        /* ── Charts Row ── */
        .charts-row { display: grid; grid-template-columns: 1fr 1.3fr; gap: 20px; margin-bottom: 24px; }
        @media (max-width: 1024px) { .charts-row { grid-template-columns: 1fr; } }
        .card { background: #fff; border-radius: 16px; border: 1px solid rgba(0,0,0,0.05); box-shadow: 0 2px 12px rgba(0,0,0,0.04); padding: 24px; }
        .card-title { font-family: 'Syne', sans-serif; font-size: 1rem; font-weight: 700; color: #0B1F4B; margin: 0 0 20px; display: flex; align-items: center; gap: 8px; }

        /* chart tooltip */
        .chart-tooltip { background: #1a1f36; border-radius: 10px; padding: 10px 14px; font-size: 0.8rem; color: #fff; box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
        .chart-tooltip-label { color: rgba(255,255,255,0.6); margin-bottom: 4px; font-size: 0.75rem; }
        .chart-tooltip-value { margin: 2px 0; }

        /* ── Tabs & Filter Bar ── */
        .db-tabs { display: flex; gap: 8px; border-bottom: 1px solid #e5e7eb; margin-bottom: 20px; }
        .db-tab {
          padding: 10px 16px; font-family: 'DM Sans', sans-serif; font-weight: 600; font-size: 0.85rem; color: #6b7280;
          border: none; background: transparent; border-bottom: 2px solid transparent; cursor: pointer; transition: all 0.2s;
          display: flex; align-items: center; gap: 8px; margin-bottom: -1px;
        }
        .db-tab:hover { color: #0B1F4B; }
        .db-tab.active { color: #0B1F4B; border-bottom-color: #C8960C; }
        
        .action-bar {
          position: sticky; top: 0; z-index: 8; background: #fff;
          display: flex; align-items: center; justify-content: space-between; gap: 12px;
          padding: 14px 0 12px; border-bottom: 1px solid #f0f0f4; margin-bottom: 0;
        }
        .search-wrap { position: relative; flex: 1; min-width: 0; max-width: 300px; }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #9ca3af; }
        .search-input {
          width: 100%; padding: 9px 14px 9px 38px; border: 1px solid #e5e7eb; border-radius: 8px;
          font-family: 'DM Sans', sans-serif; font-size: 0.85rem; outline: none; transition: border 0.2s;
        }
        .search-input:focus { border-color: #0B1F4B; }

        /* Table scrollable indépendamment de la barre d'action */
        .table-scroll { overflow-y: auto; max-height: 460px; }
        .table-scroll::-webkit-scrollbar { width: 5px; }
        .table-scroll::-webkit-scrollbar-track { background: transparent; }
        .table-scroll::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 3px; }

        /* ── Table ── */
        .db-table { width: 100%; border-collapse: collapse; }
        .db-table th { text-align: left; font-size: 0.72rem; font-weight: 600; color: #9ca3af; letter-spacing: 0.06em; text-transform: uppercase; padding: 0 16px 12px; border-bottom: 1px solid #f0f0f4; }
        .db-table td { padding: 14px 16px; border-bottom: 1px solid #f6f7fb; vertical-align: middle; font-size: 0.875rem; }
        .db-table tr:hover td { background: #fafbff; }
        .cell-bold { font-weight: 600; color: #1a1f36; }
        .chip { display: inline-block; font-size: 0.72rem; font-weight: 600; padding: 3px 8px; border-radius: 6px; }

        /* ── Action Buttons ── */
        .btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-size: 0.8rem; font-weight: 600; font-family: 'DM Sans', sans-serif;
          padding: 8px 16px; border-radius: 8px; border: none; cursor: pointer; transition: all 0.15s; white-space: nowrap;
        }
        .btn-primary { background: #0B1F4B; color: #fff; }
        .btn-primary:hover { background: #071530; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(11,31,75,0.3); }
        .btn-danger { background: #ef4444; color: #fff; }
        .btn-danger:hover { background: #b91c1c; }
        .btn-ghost { background: transparent; color: #6b7280; border: 1px solid #e5e7eb; }
        .btn-ghost:hover { background: #f9fafb; border-color: #d1d5db; }
        .icon-btn { background: transparent; border: none; cursor: pointer; padding: 6px; border-radius: 6px; color: #6b7280; transition: 0.2s; }
        .icon-btn.edit:hover { background: #dbeafe; color: #3b82f6; }
        .icon-btn.delete:hover { background: #fee2e2; color: #ef4444; }

        /* ── Modal Overlay ── */
        .modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 9999;
          display: flex; align-items: center; justify-content: center; padding: 20px;
          animation: fade-in 0.2s ease;
        }
        .modal {
          background: #fff; border-radius: 16px; width: 100%; max-width: 500px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.2); overflow: hidden;
        }
        .modal-header { padding: 20px 24px; border-bottom: 1px solid #f0f0f4; font-family: 'Syne', sans-serif; font-size: 1.1rem; font-weight: 700; color: #0B1F4B; display: flex; justify-content: space-between; align-items: center; }
        .modal-body { padding: 24px; display: flex; flex-direction: column; gap: 16px; max-height: 70vh; overflow-y: auto; }
        .modal-footer { padding: 16px 24px; border-top: 1px solid #f0f0f4; background: #f9fafb; display: flex; justify-content: flex-end; gap: 12px; }
        
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-row { display: flex; gap: 12px; }
        .form-row > * { flex: 1; }
        .form-label { font-size: 0.8rem; font-weight: 600; color: #374151; }
        .form-input { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-family: 'DM Sans', sans-serif; font-size: 0.875rem; outline: none; }
        .form-input:focus { border-color: #0B1F4B; }

        /* Toast */
        .toast {
          position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
          background: #1a1f36; color: #fff; font-size: 0.85rem;
          padding: 12px 24px; border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.2);
          display: flex; align-items: center; gap: 8px; animation: toast-in 0.3s ease; z-index: 9999;
        }
        .toast.error { background: #ef4444; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes toast-in { from { opacity: 0; transform: translateX(-50%) translateY(12px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
      `}</style>

      <div className="db-root">
        {/* ── Hero ── */}
        <div className="db-hero">
          <div className="db-hero-inner">
            <div className="db-avatar"><Shield size={40} /></div>
            <div>
              <h1 className="db-hero-name">Tableau de Bord Administrateur</h1>
              <p className="db-hero-sub">Gestion complète de la faculté</p>
              <div className="db-hero-date"><CheckCircle2 size={13} /> Panel administrateur actif · {today}</div>
            </div>
          </div>
        </div>

        <div className="db-content">
          {/* ── Stats ── */}
          <div className="stats-grid">
            {globalStats.map((stat, i) => {
              const Icon = stat.icon
              return (
                <div className="stat-card" key={i}>
                  <div>
                    <p className="stat-label">{stat.label}</p>
                    <p className="stat-value" style={{ color: stat.color }}>{stat.value}</p>
                  </div>
                  <div className="stat-icon-wrap" style={{ background: stat.bg }}>
                    <Icon size={22} color={stat.color} />
                  </div>
                </div>
              )
            })}
          </div>

          {/* ── Charts ── */}
          <div className="charts-row">
            <div className="card">
              <p className="card-title">Répartition par Département</p>
              {deptData.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={deptData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} dataKey="value" paddingAngle={2}>
                      {deptData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <ReTooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div style={{ textAlign: 'center', color: '#9ca3af', padding: '40px 0' }}>Aucune donnée</div>}
            </div>
            
            <div className="card">
              <p className="card-title">Étudiants par Filière</p>
              {filiereStats.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={filiereStats} barCategoryGap="30%">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f4" vertical={false} />
                    <XAxis dataKey="filiere" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                    <ReTooltip content={<CustomTooltip />} />
                    <Bar dataKey="students" fill="#0B1F4B" name="Étudiants" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <div style={{ textAlign: 'center', color: '#9ca3af', padding: '40px 0' }}>Aucune donnée</div>}
            </div>
          </div>

          {/* ── CRUD Table Section ── */}
          <div className="card">
            <div className="db-tabs">
              <button className={`db-tab ${currentTab === 0 ? 'active' : ''}`} onClick={() => setCurrentTab(0)}>
                <GraduationCap size={16} /> Enseignants ({MOCK_ADMIN_STATS.totalEnseignants})
              </button>
              <button className={`db-tab ${currentTab === 1 ? 'active' : ''}`} onClick={() => setCurrentTab(1)}>
                <BookOpen size={16} /> Modules ({MOCK_ADMIN_STATS.totalModules})
              </button>
              <button className={`db-tab ${currentTab === 2 ? 'active' : ''}`} onClick={() => setCurrentTab(2)}>
                <Users size={16} /> Étudiants ({MOCK_ADMIN_STATS.totalEtudiants})
              </button>
            </div>

            {/* ENSEIGNANTS */}
            {currentTab === 0 && (
              <div>
                <div className="action-bar">
                  <div className="search-wrap">
                    <Search className="search-icon" size={16} />
                    <input className="search-input" placeholder="Rechercher un enseignant..." value={searchTeacher} onChange={(e) => setSearchTeacher(e.target.value)} />
                  </div>
                  <button className="btn btn-primary" onClick={() => openAddDialog('teacher')}><Plus size={16} /> Ajouter Enseignant</button>
                </div>
                <div className="table-scroll">
                  <table className="db-table">
                    <thead>
                      <tr><th>Nom complet</th><th>Email</th><th>Département</th><th>Grade</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {teachers.map((t) => (
                        <tr key={t.id}>
                          <td className="cell-bold">{t.prenom} {t.nom}</td>
                          <td style={{ color: '#6b7280' }}>{t.email}</td>
                          <td><span className="chip" style={{ background: '#dbeafe', color: '#1e40af' }}>{t.departement || '—'}</span></td>
                          <td style={{ color: '#6b7280' }}>{t.grade || '—'}</td>
                          <td>
                            <button className="icon-btn edit" onClick={() => openEditTeacher(t)}><Edit size={16} /></button>
                            <button className="icon-btn delete" onClick={() => setDeleteDialog({ open: true, type: 'teacher', id: t.id, name: `${t.prenom} ${t.nom}` })}><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                      {teachers.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', padding: '30px', color: '#9ca3af' }}>Aucun enseignant trouvé</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MODULES */}
            {currentTab === 1 && (
              <div>
                <div className="action-bar">
                  <div className="search-wrap">
                    <Search className="search-icon" size={16} />
                    <input className="search-input" placeholder="Rechercher un module..." value={searchModule} onChange={(e) => setSearchModule(e.target.value)} />
                  </div>
                  <button className="btn btn-primary" onClick={() => openAddDialog('module')}><Plus size={16} /> Ajouter Module</button>
                </div>
                <div className="table-scroll">
                  <table className="db-table">
                    <thead>
                      <tr><th>Code</th><th>Nom</th><th>Enseignant</th><th>Filière</th><th>Heures</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {modules.map((m) => (
                        <tr key={m.id}>
                          <td><span className="chip" style={{ background: '#f0f9ff', color: '#0369a1', fontFamily: 'monospace' }}>{m.code}</span></td>
                          <td className="cell-bold">{m.nom}</td>
                          <td style={{ color: '#6b7280' }}>{m.enseignant ? `${m.enseignant.prenom} ${m.enseignant.nom}` : '—'}</td>
                          <td><span className="chip" style={{ background: '#fef3c7', color: '#92400e' }}>{m.filiere.code}</span></td>
                          <td>{m.volumeHoraire}h</td>
                          <td>
                            <button className="icon-btn edit" onClick={() => openEditModule(m)}><Edit size={16} /></button>
                            <button className="icon-btn delete" onClick={() => setDeleteDialog({ open: true, type: 'module', id: m.id, name: m.nom })}><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                      {modules.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#9ca3af' }}>Aucun module trouvé</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ÉTUDIANTS */}
            {currentTab === 2 && (
              <div>
                <div className="action-bar">
                  <div className="search-wrap">
                    <Search className="search-icon" size={16} />
                    <input className="search-input" placeholder="Rechercher par nom ou CNE..." value={searchStudent} onChange={(e) => setSearchStudent(e.target.value)} />
                  </div>
                  <button className="btn btn-primary" onClick={() => openAddDialog('student')}><Plus size={16} /> Ajouter Étudiant</button>
                </div>
                <div className="table-scroll">
                  <table className="db-table">
                    <thead>
                      <tr><th>CNE</th><th>Nom complet</th><th>Filière</th><th>Email</th><th>Biométrie</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {students.map((s) => (
                        <tr key={s.id}>
                          <td><span className="chip" style={{ background: '#e8edf5', color: '#0B1F4B', fontFamily: 'monospace' }}>{s.cne}</span></td>
                          <td className="cell-bold">{s.prenom} {s.nom}</td>
                          <td><span className="chip" style={{ background: '#dcfce7', color: '#15803d' }}>{s.filiere?.code || '—'}</span></td>
                          <td style={{ color: '#6b7280' }}>{s.email}</td>
                          <td>
                            {s.biometricEnrolled
                              ? <span className="chip" style={{ background: '#d1fae5', color: '#065f46' }}>Inscrit</span>
                              : <span className="chip" style={{ background: '#fee2e2', color: '#b91c1c' }}>Non inscrit</span>
                            }
                          </td>
                          <td>
                            <button className="icon-btn edit" onClick={() => openEditStudent(s)}><Edit size={16} /></button>
                            <button className="icon-btn delete" onClick={() => setDeleteDialog({ open: true, type: 'student', id: s.id, name: `${s.prenom} ${s.nom}` })}><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                      {students.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#9ca3af' }}>Aucun étudiant trouvé</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Add/Edit Modal ── */}
        {dialogOpen && (
          <div className="modal-overlay" onClick={() => setDialogOpen(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                {dialogMode === 'add' ? 'Ajouter' : 'Modifier'} {dialogType === 'teacher' ? 'un Enseignant' : dialogType === 'module' ? 'un Module' : 'un Étudiant'}
                <button className="icon-btn" onClick={() => setDialogOpen(false)}><X size={20} /></button>
              </div>
              <div className="modal-body">
                {dialogType === 'teacher' && (
                  <>
                    <div className="form-row">
                      <div className="form-group"><label className="form-label">Prénom *</label><input className="form-input" value={teacherForm.prenom} onChange={(e) => setTeacherForm((f) => ({ ...f, prenom: e.target.value }))} /></div>
                      <div className="form-group"><label className="form-label">Nom *</label><input className="form-input" value={teacherForm.nom} onChange={(e) => setTeacherForm((f) => ({ ...f, nom: e.target.value }))} /></div>
                    </div>
                    <div className="form-group"><label className="form-label">Email *</label><input type="email" className="form-input" value={teacherForm.email} onChange={(e) => setTeacherForm((f) => ({ ...f, email: e.target.value }))} /></div>
                    <div className="form-group"><label className="form-label">Département</label><input className="form-input" value={teacherForm.departement} onChange={(e) => setTeacherForm((f) => ({ ...f, departement: e.target.value }))} /></div>
                    <div className="form-group"><label className="form-label">Grade</label><input className="form-input" value={teacherForm.grade} onChange={(e) => setTeacherForm((f) => ({ ...f, grade: e.target.value }))} /></div>
                  </>
                )}
                {dialogType === 'module' && (
                  <>
                    <div className="form-group"><label className="form-label">Code *</label><input className="form-input" value={moduleForm.code} onChange={(e) => setModuleForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} /></div>
                    <div className="form-group"><label className="form-label">Nom *</label><input className="form-input" value={moduleForm.nom} onChange={(e) => setModuleForm((f) => ({ ...f, nom: e.target.value }))} /></div>
                    <div className="form-group"><label className="form-label">Volume horaire (h)</label><input type="number" className="form-input" value={moduleForm.volumeHoraire} onChange={(e) => setModuleForm((f) => ({ ...f, volumeHoraire: parseInt(e.target.value) || 0 }))} /></div>
                    <div className="form-group">
                      <label className="form-label">Filière</label>
                      <select className="form-input" value={moduleForm.filiereId} onChange={(e) => setModuleForm((f) => ({ ...f, filiereId: e.target.value }))}>
                        <option value="" disabled>Sélectionner une filière</option>
                        {filieres.map((f) => <option key={f.id} value={f.id}>{f.code} — {f.nom}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Enseignant</label>
                      <select className="form-input" value={moduleForm.enseignantId} onChange={(e) => setModuleForm((f) => ({ ...f, enseignantId: e.target.value }))}>
                        <option value="">Aucun</option>
                        {teachers.map((t) => <option key={t.id} value={t.id}>{t.prenom} {t.nom}</option>)}
                      </select>
                    </div>
                  </>
                )}
                {dialogType === 'student' && (
                  <>
                    <div className="form-row">
                      <div className="form-group"><label className="form-label">Prénom *</label><input className="form-input" value={studentForm.prenom} onChange={(e) => setStudentForm((f) => ({ ...f, prenom: e.target.value }))} /></div>
                      <div className="form-group"><label className="form-label">Nom *</label><input className="form-input" value={studentForm.nom} onChange={(e) => setStudentForm((f) => ({ ...f, nom: e.target.value }))} /></div>
                    </div>
                    <div className="form-group"><label className="form-label">CNE *</label><input className="form-input" value={studentForm.cne} onChange={(e) => setStudentForm((f) => ({ ...f, cne: e.target.value }))} /></div>
                    <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-input" value={studentForm.email} onChange={(e) => setStudentForm((f) => ({ ...f, email: e.target.value }))} /></div>
                    <div className="form-group">
                      <label className="form-label">Filière</label>
                      <select className="form-input" value={studentForm.filiereId} onChange={(e) => setStudentForm((f) => ({ ...f, filiereId: e.target.value }))}>
                        <option value="" disabled>Sélectionner une filière</option>
                        {filieres.map((f) => <option key={f.id} value={f.id}>{f.code} — {f.nom}</option>)}
                      </select>
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-ghost" onClick={() => setDialogOpen(false)}>Annuler</button>
                <button className="btn btn-primary" onClick={handleSave}>
                  {dialogMode === 'add' ? <><Plus size={14}/> Ajouter</> : <><CheckCircle2 size={14}/> Enregistrer</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Delete Confirmation Modal ── */}
        {deleteDialog.open && (
          <div className="modal-overlay" onClick={() => setDeleteDialog(d => ({ ...d, open: false }))}>
            <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
              <div className="modal-header" style={{ color: '#b91c1c' }}><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><AlertTriangle size={20} /> Suppression</div></div>
              <div className="modal-body">Êtes-vous sûr de vouloir supprimer <strong>{deleteDialog.name}</strong> ? Cette action est irréversible.</div>
              <div className="modal-footer">
                <button className="btn btn-ghost" onClick={() => setDeleteDialog(d => ({ ...d, open: false }))}>Annuler</button>
                <button className="btn btn-danger" onClick={handleConfirmDelete}><Trash2 size={14} /> Supprimer</button>
              </div>
            </div>
          </div>
        )}

        {/* ── Toast ── */}
        {toast && (
          <div className={`toast ${toast.type}`}>
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            {toast.message}
          </div>
        )}
      </div>
    </>
  )
}