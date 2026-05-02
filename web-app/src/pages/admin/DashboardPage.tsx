import { useState } from 'react'
import {
  Typography, Avatar, Button, Card, CardContent, Grid, Tabs, Tab, Box,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Chip, Alert,
  Tooltip, Select, MenuItem, FormControl, InputLabel, InputAdornment,
  IconButton, Snackbar, CircularProgress
} from '@mui/material'
import {
  Users, BookOpen, GraduationCap, Plus, Edit, Trash2, BarChart3,
  Search, Shield, AlertTriangle, CheckCircle2
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  adminApi,
  type CreateTeacherRequest,
  type CreateStudentRequest,
  type CreateModuleRequest,
} from '@/api/admin'
import type { Teacher, Student, AcademicModule, Filiere } from '@/types'

const DEPT_COLORS: Record<string, string> = {
  'Génie Informatique': '#3b82f6',
  'Réseaux': '#10b981',
  'Systèmes': '#f59e0b',
  'Intelligence Artificielle': '#8b5cf6',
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

export default function AdminDashboardPage() {
  const queryClient = useQueryClient()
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

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })
  const showSnack = (message: string, severity: 'success' | 'error' = 'success') =>
    setSnackbar({ open: true, message, severity })

  // Queries
  const { data: teachersPage, isLoading: loadingTeachers } = useQuery({
    queryKey: ['admin', 'teachers', searchTeacher],
    queryFn: () => adminApi.listTeachers(searchTeacher || undefined),
  })
  const { data: studentsPage, isLoading: loadingStudents } = useQuery({
    queryKey: ['admin', 'students', searchStudent],
    queryFn: () => adminApi.listStudents({ search: searchStudent || undefined }),
  })
  const { data: modulesPage, isLoading: loadingModules } = useQuery({
    queryKey: ['admin', 'modules', searchModule],
    queryFn: () => adminApi.listModules(searchModule || undefined),
  })
  const { data: filieres = [] } = useQuery<Filiere[]>({
    queryKey: ['admin', 'filieres'],
    queryFn: () => adminApi.listFilieres(),
  })
  const { data: stats } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => adminApi.stats(),
  })

  const teachers: Teacher[] = teachersPage?.content ?? []
  const students: Student[] = studentsPage?.content ?? []
  const modules: AcademicModule[] = modulesPage?.content ?? []

  // Mutations — teachers
  const createTeacher = useMutation({
    mutationFn: (d: CreateTeacherRequest) => adminApi.createTeacher(d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'teachers'] }); showSnack('Enseignant ajouté avec succès') },
    onError: () => showSnack('Erreur lors de la création', 'error'),
  })
  const updateTeacher = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateTeacherRequest> }) => adminApi.updateTeacher(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'teachers'] }); showSnack('Enseignant modifié') },
    onError: () => showSnack('Erreur lors de la modification', 'error'),
  })
  const deleteTeacher = useMutation({
    mutationFn: (id: string) => adminApi.deleteTeacher(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'teachers'] }); showSnack('Enseignant supprimé') },
    onError: () => showSnack('Erreur lors de la suppression', 'error'),
  })

  // Mutations — modules
  const createModule = useMutation({
    mutationFn: (d: CreateModuleRequest) => adminApi.createModule(d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'modules'] }); showSnack('Module ajouté avec succès') },
    onError: () => showSnack('Erreur lors de la création', 'error'),
  })
  const updateModule = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateModuleRequest> }) => adminApi.updateModule(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'modules'] }); showSnack('Module modifié') },
    onError: () => showSnack('Erreur lors de la modification', 'error'),
  })
  const deleteModule = useMutation({
    mutationFn: (id: string) => adminApi.deleteModule(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'modules'] }); showSnack('Module supprimé') },
    onError: () => showSnack('Erreur lors de la suppression', 'error'),
  })

  // Mutations — students
  const createStudent = useMutation({
    mutationFn: (d: CreateStudentRequest) => adminApi.createStudent(d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'students'] }); showSnack('Étudiant ajouté avec succès') },
    onError: () => showSnack('Erreur lors de la création', 'error'),
  })
  const updateStudent = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateStudentRequest> }) => adminApi.updateStudent(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'students'] }); showSnack('Étudiant modifié') },
    onError: () => showSnack('Erreur lors de la modification', 'error'),
  })
  const deleteStudent = useMutation({
    mutationFn: (id: string) => adminApi.deleteStudent(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'students'] }); showSnack('Étudiant supprimé') },
    onError: () => showSnack('Erreur lors de la suppression', 'error'),
  })

  // Dialog open handlers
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

  // Charts data (derived from queries)
  const deptData = Object.entries(
    teachers.reduce<Record<string, number>>((acc, t) => {
      const dept = t.departement || 'Autre'
      acc[dept] = (acc[dept] || 0) + 1
      return acc
    }, {})
  ).map(([name, value]) => ({ name: name.split(' ').slice(-1)[0], value, color: DEPT_COLORS[name] || '#6b7280' }))

  const filiereStats = filieres.slice(0, 5).map((f) => ({
    filiere: f.code,
    students: students.filter((s) => s.filiere?.id === f.id).length,
  }))

  return (
    <div>
      {/* Header Banner */}
      <div style={{ background: 'linear-gradient(135deg, #3b0764 0%, #4c1d95 60%, #6d28d9 100%)', padding: '24px 24px 36px' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div className="text-white">
              <Typography variant="h5" style={{ fontWeight: 700 }}>Tableau de Bord Administrateur</Typography>
              <Typography variant="body2" style={{ opacity: 0.7 }}>Gestion complète de la faculté</Typography>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-4 pb-8">
        {/* Stats Cards */}
        <Grid container spacing={2} className="mb-4">
          {[
            { label: 'Enseignants', value: stats?.totalEnseignants ?? teachers.length, icon: <GraduationCap className="w-7 h-7" />, color: '#8b5cf6', bg: '#ede9fe' },
            { label: 'Modules', value: stats?.totalModules ?? modules.length, icon: <BookOpen className="w-7 h-7" />, color: '#3b82f6', bg: '#dbeafe' },
            { label: 'Étudiants', value: stats?.totalEtudiants ?? students.length, icon: <Users className="w-7 h-7" />, color: '#10b981', bg: '#d1fae5' },
            {
              label: 'Taux Moyen',
              value: stats ? `${Math.round(stats.tauxPresenceMoyen)}%` : '—',
              icon: <BarChart3 className="w-7 h-7" />,
              color: '#f59e0b', bg: '#fef3c7'
            },
          ].map((stat, i) => (
            <Grid item xs={6} sm={3} key={i}>
              <Card style={{ borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <CardContent style={{ padding: '16px' }}>
                  <Box className="flex items-center justify-between">
                    <div>
                      <Typography variant="caption" style={{ color: '#6b7280' }}>{stat.label}</Typography>
                      <Typography variant="h4" style={{ fontWeight: 800, color: stat.color, lineHeight: 1.2 }}>
                        {stat.value}
                      </Typography>
                    </div>
                    <div className="rounded-full flex items-center justify-center" style={{ width: 48, height: 48, background: stat.bg, color: stat.color }}>
                      {stat.icon}
                    </div>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Charts */}
        <Grid container spacing={3} className="mb-4">
          <Grid item xs={12} md={5}>
            <Card style={{ borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <CardContent>
                <Typography variant="h6" style={{ fontWeight: 700, color: '#4c1d95', marginBottom: 16 }}>
                  Répartition par Département
                </Typography>
                {deptData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={deptData} cx="50%" cy="50%"
                        innerRadius={55} outerRadius={90} dataKey="value"
                        label={({ name, value }) => `${name} (${value})`}
                      >
                        {deptData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <ReTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-60 text-gray-400 text-sm">
                    Données à charger
                  </div>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            <Card style={{ borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <CardContent>
                <Typography variant="h6" style={{ fontWeight: 700, color: '#4c1d95', marginBottom: 16 }}>
                  Étudiants par Filière
                </Typography>
                {filiereStats.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={filiereStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="filiere" />
                      <YAxis />
                      <ReTooltip />
                      <Legend />
                      <Bar dataKey="students" fill="#8b5cf6" name="Étudiants" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-60 text-gray-400 text-sm">
                    Données à charger
                  </div>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* CRUD Tables */}
        <Card style={{ borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <CardContent>
            <Tabs
              value={currentTab}
              onChange={(_, v) => setCurrentTab(v)}
              sx={{
                '& .MuiTabs-indicator': { background: '#4c1d95' },
                '& .Mui-selected': { color: '#4c1d95 !important' },
              }}
            >
              <Tab icon={<GraduationCap className="w-4 h-4" />} iconPosition="start" label={`Enseignants (${teachers.length})`} />
              <Tab icon={<BookOpen className="w-4 h-4" />} iconPosition="start" label={`Modules (${modules.length})`} />
              <Tab icon={<Users className="w-4 h-4" />} iconPosition="start" label={`Étudiants (${students.length})`} />
            </Tabs>

            {/* ENSEIGNANTS */}
            {currentTab === 0 && (
              <Box className="mt-4">
                <Box className="flex flex-col sm:flex-row gap-3 justify-between mb-4">
                  <TextField
                    size="small" placeholder="Rechercher un enseignant..."
                    value={searchTeacher} onChange={(e) => setSearchTeacher(e.target.value)}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Search className="w-4 h-4 text-gray-400" /></InputAdornment> }}
                    style={{ flex: 1, maxWidth: 320 }}
                  />
                  <Button
                    variant="contained" startIcon={<Plus className="w-4 h-4" />}
                    onClick={() => openAddDialog('teacher')}
                    style={{ background: '#4c1d95', borderRadius: '8px' }}
                  >
                    Ajouter Enseignant
                  </Button>
                </Box>
                {loadingTeachers ? (
                  <div className="flex justify-center py-8"><CircularProgress style={{ color: '#4c1d95' }} /></div>
                ) : (
                  <TableContainer component={Paper} elevation={0} style={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                    <Table>
                      <TableHead>
                        <TableRow style={{ background: '#f8fafc' }}>
                          <TableCell style={{ fontWeight: 700 }}>Nom</TableCell>
                          <TableCell style={{ fontWeight: 700 }}>Email</TableCell>
                          <TableCell style={{ fontWeight: 700 }} className="hidden md:table-cell">Département</TableCell>
                          <TableCell style={{ fontWeight: 700 }} className="hidden sm:table-cell">Grade</TableCell>
                          <TableCell style={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {teachers.map((t) => (
                          <TableRow key={t.id} hover>
                            <TableCell>
                              <Box className="flex items-center gap-2">
                                <Avatar style={{ width: 32, height: 32, background: '#ede9fe', color: '#4c1d95', fontSize: '0.75rem' }}>
                                  {`${t.prenom[0]}${t.nom[0]}`}
                                </Avatar>
                                <span style={{ fontWeight: 600 }}>{t.prenom} {t.nom}</span>
                              </Box>
                            </TableCell>
                            <TableCell style={{ color: '#6b7280', fontSize: '0.85rem' }}>{t.email}</TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Chip label={t.departement || '—'} size="small" style={{ background: '#dbeafe', color: '#1e40af', fontSize: '0.75rem' }} />
                            </TableCell>
                            <TableCell className="hidden sm:table-cell" style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                              {t.grade || '—'}
                            </TableCell>
                            <TableCell>
                              <Tooltip title="Modifier">
                                <IconButton size="small" onClick={() => openEditTeacher(t)} style={{ color: '#3b82f6' }}>
                                  <Edit className="w-4 h-4" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Supprimer">
                                <IconButton
                                  size="small"
                                  onClick={() => setDeleteDialog({ open: true, type: 'teacher', id: t.id, name: `${t.prenom} ${t.nom}` })}
                                  style={{ color: '#ef4444' }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))}
                        {teachers.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5} align="center" style={{ color: '#9ca3af', padding: '32px' }}>
                              Aucun enseignant trouvé
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Box>
            )}

            {/* MODULES */}
            {currentTab === 1 && (
              <Box className="mt-4">
                <Box className="flex flex-col sm:flex-row gap-3 justify-between mb-4">
                  <TextField
                    size="small" placeholder="Rechercher un module..."
                    value={searchModule} onChange={(e) => setSearchModule(e.target.value)}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Search className="w-4 h-4 text-gray-400" /></InputAdornment> }}
                    style={{ flex: 1, maxWidth: 320 }}
                  />
                  <Button
                    variant="contained" startIcon={<Plus className="w-4 h-4" />}
                    onClick={() => openAddDialog('module')}
                    style={{ background: '#4c1d95', borderRadius: '8px' }}
                  >
                    Ajouter Module
                  </Button>
                </Box>
                {loadingModules ? (
                  <div className="flex justify-center py-8"><CircularProgress style={{ color: '#4c1d95' }} /></div>
                ) : (
                  <TableContainer component={Paper} elevation={0} style={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                    <Table>
                      <TableHead>
                        <TableRow style={{ background: '#f8fafc' }}>
                          <TableCell style={{ fontWeight: 700 }}>Code</TableCell>
                          <TableCell style={{ fontWeight: 700 }}>Nom</TableCell>
                          <TableCell style={{ fontWeight: 700 }} className="hidden md:table-cell">Enseignant</TableCell>
                          <TableCell style={{ fontWeight: 700 }} className="hidden sm:table-cell">Filière</TableCell>
                          <TableCell style={{ fontWeight: 700 }} className="hidden md:table-cell">Heures</TableCell>
                          <TableCell style={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {modules.map((m) => (
                          <TableRow key={m.id} hover>
                            <TableCell>
                              <span className="font-mono text-xs px-2 py-1 rounded" style={{ background: '#f0f9ff', color: '#0369a1' }}>
                                {m.code}
                              </span>
                            </TableCell>
                            <TableCell style={{ fontWeight: 600 }}>{m.nom}</TableCell>
                            <TableCell className="hidden md:table-cell" style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                              {m.enseignant ? `${m.enseignant.prenom} ${m.enseignant.nom}` : '—'}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Chip label={m.filiere.code} size="small" style={{ background: '#fef3c7', color: '#92400e', fontSize: '0.75rem' }} />
                            </TableCell>
                            <TableCell className="hidden md:table-cell">{m.volumeHoraire}h</TableCell>
                            <TableCell>
                              <Tooltip title="Modifier">
                                <IconButton size="small" onClick={() => openEditModule(m)} style={{ color: '#3b82f6' }}>
                                  <Edit className="w-4 h-4" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Supprimer">
                                <IconButton
                                  size="small"
                                  onClick={() => setDeleteDialog({ open: true, type: 'module', id: m.id, name: m.nom })}
                                  style={{ color: '#ef4444' }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))}
                        {modules.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={6} align="center" style={{ color: '#9ca3af', padding: '32px' }}>
                              Aucun module trouvé
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Box>
            )}

            {/* ÉTUDIANTS */}
            {currentTab === 2 && (
              <Box className="mt-4">
                <Box className="flex flex-col sm:flex-row gap-3 justify-between mb-4">
                  <TextField
                    size="small" placeholder="Rechercher par nom ou CNE..."
                    value={searchStudent} onChange={(e) => setSearchStudent(e.target.value)}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Search className="w-4 h-4 text-gray-400" /></InputAdornment> }}
                    style={{ flex: 1, maxWidth: 320 }}
                  />
                  <Button
                    variant="contained" startIcon={<Plus className="w-4 h-4" />}
                    onClick={() => openAddDialog('student')}
                    style={{ background: '#4c1d95', borderRadius: '8px' }}
                  >
                    Ajouter Étudiant
                  </Button>
                </Box>
                {loadingStudents ? (
                  <div className="flex justify-center py-8"><CircularProgress style={{ color: '#4c1d95' }} /></div>
                ) : (
                  <TableContainer component={Paper} elevation={0} style={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                    <Table>
                      <TableHead>
                        <TableRow style={{ background: '#f8fafc' }}>
                          <TableCell style={{ fontWeight: 700 }}>CNE</TableCell>
                          <TableCell style={{ fontWeight: 700 }}>Nom</TableCell>
                          <TableCell style={{ fontWeight: 700 }} className="hidden sm:table-cell">Filière</TableCell>
                          <TableCell style={{ fontWeight: 700 }} className="hidden md:table-cell">Email</TableCell>
                          <TableCell style={{ fontWeight: 700 }}>Biométrie</TableCell>
                          <TableCell style={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {students.map((s) => (
                          <TableRow key={s.id} hover>
                            <TableCell>
                              <span className="font-mono text-xs px-2 py-1 rounded" style={{ background: '#f5f3ff', color: '#5b21b6' }}>
                                {s.cne}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Box className="flex items-center gap-2">
                                <Avatar style={{ width: 32, height: 32, background: '#d1fae5', color: '#065f46', fontSize: '0.75rem' }}>
                                  {`${s.prenom[0]}${s.nom[0]}`}
                                </Avatar>
                                <span style={{ fontWeight: 600 }}>{s.prenom} {s.nom}</span>
                              </Box>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Chip label={s.filiere?.code || '—'} size="small" style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.75rem' }} />
                            </TableCell>
                            <TableCell className="hidden md:table-cell" style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                              {s.email}
                            </TableCell>
                            <TableCell>
                              {s.biometricEnrolled ? (
                                <Chip label="Inscrit" size="small" style={{ background: '#d1fae5', color: '#065f46' }} />
                              ) : (
                                <Chip label="Non inscrit" size="small" style={{ background: '#fee2e2', color: '#b91c1c' }} icon={<AlertTriangle className="w-3 h-3" />} />
                              )}
                            </TableCell>
                            <TableCell>
                              <Tooltip title="Modifier">
                                <IconButton size="small" onClick={() => openEditStudent(s)} style={{ color: '#3b82f6' }}>
                                  <Edit className="w-4 h-4" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Supprimer">
                                <IconButton
                                  size="small"
                                  onClick={() => setDeleteDialog({ open: true, type: 'student', id: s.id, name: `${s.prenom} ${s.nom}` })}
                                  style={{ color: '#ef4444' }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))}
                        {students.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={6} align="center" style={{ color: '#9ca3af', padding: '32px' }}>
                              Aucun étudiant trouvé
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Box>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle style={{ borderBottom: '1px solid #e5e7eb', fontWeight: 700, color: '#4c1d95' }}>
          {dialogMode === 'add' ? 'Ajouter' : 'Modifier'}{' '}
          {dialogType === 'teacher' ? 'un Enseignant' : dialogType === 'module' ? 'un Module' : 'un Étudiant'}
        </DialogTitle>
        <DialogContent>
          <Box className="space-y-4 mt-4">
            {dialogType === 'teacher' && (
              <>
                <Box className="flex gap-3">
                  <TextField fullWidth label="Prénom *" value={teacherForm.prenom}
                    onChange={(e) => setTeacherForm((f) => ({ ...f, prenom: e.target.value }))} />
                  <TextField fullWidth label="Nom *" value={teacherForm.nom}
                    onChange={(e) => setTeacherForm((f) => ({ ...f, nom: e.target.value }))} />
                </Box>
                <TextField fullWidth label="Email *" type="email" value={teacherForm.email}
                  onChange={(e) => setTeacherForm((f) => ({ ...f, email: e.target.value }))} />
                <TextField fullWidth label="Département" value={teacherForm.departement}
                  onChange={(e) => setTeacherForm((f) => ({ ...f, departement: e.target.value }))} />
                <TextField fullWidth label="Grade" value={teacherForm.grade}
                  onChange={(e) => setTeacherForm((f) => ({ ...f, grade: e.target.value }))} />
              </>
            )}
            {dialogType === 'module' && (
              <>
                <TextField fullWidth label="Code *" value={moduleForm.code}
                  onChange={(e) => setModuleForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} />
                <TextField fullWidth label="Nom *" value={moduleForm.nom}
                  onChange={(e) => setModuleForm((f) => ({ ...f, nom: e.target.value }))} />
                <TextField fullWidth label="Volume horaire (h)" type="number" value={moduleForm.volumeHoraire}
                  onChange={(e) => setModuleForm((f) => ({ ...f, volumeHoraire: parseInt(e.target.value) || 0 }))} />
                <FormControl fullWidth>
                  <InputLabel>Filière</InputLabel>
                  <Select value={moduleForm.filiereId} label="Filière"
                    onChange={(e) => setModuleForm((f) => ({ ...f, filiereId: e.target.value }))}>
                    {filieres.map((f) => <MenuItem key={f.id} value={f.id}>{f.code} — {f.nom}</MenuItem>)}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Enseignant (optionnel)</InputLabel>
                  <Select value={moduleForm.enseignantId} label="Enseignant (optionnel)"
                    onChange={(e) => setModuleForm((f) => ({ ...f, enseignantId: e.target.value }))}>
                    <MenuItem value=""><em>Aucun</em></MenuItem>
                    {teachers.map((t) => <MenuItem key={t.id} value={t.id}>{t.prenom} {t.nom}</MenuItem>)}
                  </Select>
                </FormControl>
              </>
            )}
            {dialogType === 'student' && (
              <>
                <Box className="flex gap-3">
                  <TextField fullWidth label="Prénom *" value={studentForm.prenom}
                    onChange={(e) => setStudentForm((f) => ({ ...f, prenom: e.target.value }))} />
                  <TextField fullWidth label="Nom *" value={studentForm.nom}
                    onChange={(e) => setStudentForm((f) => ({ ...f, nom: e.target.value }))} />
                </Box>
                <TextField fullWidth label="CNE *" value={studentForm.cne}
                  onChange={(e) => setStudentForm((f) => ({ ...f, cne: e.target.value }))} />
                <TextField fullWidth label="Email" type="email" value={studentForm.email}
                  onChange={(e) => setStudentForm((f) => ({ ...f, email: e.target.value }))} />
                <FormControl fullWidth>
                  <InputLabel>Filière</InputLabel>
                  <Select value={studentForm.filiereId} label="Filière"
                    onChange={(e) => setStudentForm((f) => ({ ...f, filiereId: e.target.value }))}>
                    {filieres.map((f) => <MenuItem key={f.id} value={f.id}>{f.code} — {f.nom}</MenuItem>)}
                  </Select>
                </FormControl>
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb' }}>
          <Button onClick={() => setDialogOpen(false)} style={{ color: '#6b7280' }}>Annuler</Button>
          <Button
            variant="contained" onClick={handleSave}
            startIcon={dialogMode === 'add' ? <Plus className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            style={{ background: '#4c1d95', borderRadius: '8px' }}
          >
            {dialogMode === 'add' ? 'Ajouter' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog((d) => ({ ...d, open: false }))} maxWidth="xs" fullWidth>
        <DialogTitle style={{ fontWeight: 700, color: '#b91c1c' }}>
          <Trash2 className="inline w-5 h-5 mr-2" />
          Confirmer la suppression
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" style={{ borderRadius: '8px' }}>
            Êtes-vous sûr de vouloir supprimer <strong>"{deleteDialog.name}"</strong> ?
            Cette action est irréversible.
          </Alert>
        </DialogContent>
        <DialogActions style={{ padding: '16px 24px' }}>
          <Button onClick={() => setDeleteDialog((d) => ({ ...d, open: false }))} style={{ color: '#6b7280' }}>
            Annuler
          </Button>
          <Button
            variant="contained" onClick={handleConfirmDelete}
            style={{ background: '#ef4444', borderRadius: '8px' }}
            startIcon={<Trash2 className="w-4 h-4" />}
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          style={{ borderRadius: '10px' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  )
}
