import { useState } from 'react'
import {
  Typography, Avatar, Button, Card, CardContent, Grid, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Alert, Box, Tooltip, Snackbar, CircularProgress
} from '@mui/material'
import {
  Users, UserCheck, UserX, AlertTriangle, TrendingUp, Calendar,
  GraduationCap, BookOpen, BarChart3, Play, Eye, CheckCircle2
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, Legend, ResponsiveContainer
} from 'recharts'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useAuthStore } from '@/store/auth.store'
import { sessionsApi } from '@/api/sessions'
import type { Teacher, CourseSession } from '@/types'

// Static placeholder data — connect to aggregate endpoints when backend provides them
const weeklyData = [
  { day: 'Lun', present: 45, absent: 5 },
  { day: 'Mar', present: 42, absent: 8 },
  { day: 'Mer', present: 48, absent: 2 },
  { day: 'Jeu', present: 44, absent: 6 },
  { day: 'Ven', present: 46, absent: 4 },
]
const monthlyTrend = [
  { month: 'Jan', taux: 88 },
  { month: 'Fév', taux: 85 },
  { month: 'Mar', taux: 90 },
  { month: 'Avr', taux: 87 },
]
const COLORS_PIE = ['#10b981', '#ef4444']

const STATUS_CONFIG: Record<string, { label: string; bg: string; color: string }> = {
  PLANNED: { label: 'Planifiée', bg: '#dbeafe', color: '#1e40af' },
  OPEN: { label: 'En cours', bg: '#d1fae5', color: '#065f46' },
  CLOSED: { label: 'Terminée', bg: '#f3f4f6', color: '#6b7280' },
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user) as Teacher | null
  const queryClient = useQueryClient()
  const [snack, setSnack] = useState('')

  const { data: sessionsPage, isLoading, isError } = useQuery({
    queryKey: ['sessions', 'all'],
    queryFn: () => sessionsApi.list(),
  })

  const openMutation = useMutation({
    mutationFn: (id: string) => sessionsApi.open(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
      setSnack('Séance ouverte avec succès')
    },
  })

  const closeMutation = useMutation({
    mutationFn: (id: string) => sessionsApi.close(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
      setSnack('Séance clôturée')
    },
  })

  const sessions: CourseSession[] = sessionsPage?.content ?? []
  const openSessions = sessions.filter((s) => s.statut === 'OPEN')
  const plannedSessions = sessions.filter((s) => s.statut === 'PLANNED')
  const closedSessions = sessions.filter((s) => s.statut === 'CLOSED')

  const presenceDistribution = [
    { name: 'Présents', value: openSessions.length > 0 ? openSessions.length * 42 : 42 },
    { name: 'Absents', value: openSessions.length > 0 ? openSessions.length * 8 : 8 },
  ]

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  const userFullName = user ? `${user.prenom} ${user.nom}` : ''
  const initials = userFullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div>
      {/* Profile Banner */}
      <div style={{ background: 'linear-gradient(135deg, #0f2e5c 0%, #1a4a8a 100%)', padding: '24px 24px 40px' }}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <Avatar
            style={{
              width: 90, height: 90,
              border: '4px solid rgba(200,150,12,0.8)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              background: 'rgba(255,255,255,0.15)',
              fontSize: '2rem', color: 'white', flexShrink: 0,
            }}
          >
            {initials}
          </Avatar>
          <div className="text-white text-center sm:text-left">
            <Typography variant="h5" style={{ fontWeight: 700 }}>{userFullName}</Typography>
            <Typography variant="body2" style={{ opacity: 0.8 }}>{user?.grade || 'Enseignant'}</Typography>
            <Typography variant="body2" style={{ opacity: 0.6 }}>{user?.departement || 'FST Marrakech'}</Typography>
            <div className="flex items-center gap-2 mt-1 justify-center sm:justify-start">
              <Calendar className="w-4 h-4 opacity-60" />
              <Typography variant="caption" style={{ opacity: 0.6 }}>{today}</Typography>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-6 pb-8">
        {/* Error state */}
        {isError && (
          <Alert severity="error" className="mb-4" style={{ borderRadius: '12px' }}>
            Impossible de charger les séances. Vérifiez votre connexion.
          </Alert>
        )}

        {/* Open sessions alert */}
        {openSessions.length > 0 && (
          <Alert
            severity="info"
            className="mb-4"
            style={{ borderRadius: '12px', border: '1px solid #93c5fd' }}
            icon={<Eye className="w-5 h-5" />}
          >
            <strong>{openSessions.length} séance(s) en cours</strong> — suivez les présences en temps réel.
          </Alert>
        )}

        {/* Stats Cards */}
        <Grid container spacing={2} className="mb-4">
          {[
            { label: 'Total Séances', value: isLoading ? '…' : sessions.length, icon: <BarChart3 className="w-7 h-7" />, color: '#3b82f6', bg: '#dbeafe' },
            { label: 'En cours', value: isLoading ? '…' : openSessions.length, icon: <UserCheck className="w-7 h-7" />, color: '#10b981', bg: '#d1fae5' },
            { label: 'Planifiées', value: isLoading ? '…' : plannedSessions.length, icon: <BookOpen className="w-7 h-7" />, color: '#f59e0b', bg: '#fef3c7' },
            { label: 'Terminées', value: isLoading ? '…' : closedSessions.length, icon: <CheckCircle2 className="w-7 h-7" />, color: '#6b7280', bg: '#f3f4f6' },
          ].map((stat, i) => (
            <Grid item xs={6} sm={3} key={i}>
              <Card style={{ borderRadius: '16px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <CardContent style={{ padding: '16px' }}>
                  <Box className="flex items-center justify-between">
                    <div>
                      <Typography variant="caption" style={{ color: '#6b7280' }}>{stat.label}</Typography>
                      <Typography variant="h4" style={{ fontWeight: 800, color: stat.color, lineHeight: 1.2 }}>
                        {stat.value}
                      </Typography>
                    </div>
                    <div
                      className="rounded-full flex items-center justify-center"
                      style={{ width: 48, height: 48, background: stat.bg, color: stat.color }}
                    >
                      {stat.icon}
                    </div>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Charts Row */}
        <Grid container spacing={3} className="mb-4">
          <Grid item xs={12} lg={8}>
            <Card style={{ borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <CardContent>
                <Typography variant="h6" style={{ fontWeight: 700, color: '#0f2e5c', marginBottom: 16 }}>
                  Évolution Hebdomadaire des Présences
                </Typography>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <ReTooltip />
                    <Legend />
                    <Bar dataKey="present" fill="#10b981" name="Présents" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="absent" fill="#ef4444" name="Absents" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} lg={4}>
            <Card style={{ borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <CardContent>
                <Typography variant="h6" style={{ fontWeight: 700, color: '#0f2e5c', marginBottom: 16 }}>
                  Distribution — Séances en Cours
                </Typography>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={presenceDistribution}
                      cx="50%" cy="50%"
                      innerRadius={50} outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {presenceDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS_PIE[index]} />
                      ))}
                    </Pie>
                    <ReTooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-2">
                  <div className="flex items-center gap-1 text-xs text-gray-600">
                    <div className="w-3 h-3 rounded-full" style={{ background: '#10b981' }} />
                    Présents
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-600">
                    <div className="w-3 h-3 rounded-full" style={{ background: '#ef4444' }} />
                    Absents
                  </div>
                </div>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Monthly Trend */}
        <Card className="mb-4" style={{ borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <CardContent>
            <Typography variant="h6" style={{ fontWeight: 700, color: '#0f2e5c', marginBottom: 16 }}>
              <TrendingUp className="inline w-5 h-5 mr-2 text-blue-600" />
              Tendance Mensuelle du Taux de Présence
            </Typography>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" />
                <YAxis domain={[70, 100]} />
                <ReTooltip />
                <Line
                  type="monotone" dataKey="taux" stroke="#0f2e5c" strokeWidth={3}
                  dot={{ r: 5, fill: '#c8960c' }} name="Taux (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sessions Management Table */}
        <Card style={{ borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <CardContent>
            <Box className="flex items-center justify-between mb-4">
              <Typography variant="h6" style={{ fontWeight: 700, color: '#0f2e5c' }}>
                <BookOpen className="inline w-5 h-5 mr-2" />
                Gestion des Séances
              </Typography>
              <Typography variant="caption" style={{ color: '#6b7280' }}>
                {sessions.length} séance(s) au total
              </Typography>
            </Box>

            {isLoading ? (
              <div className="flex justify-center py-12">
                <CircularProgress style={{ color: '#0f2e5c' }} />
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Aucune séance disponible.</p>
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="md:hidden space-y-3">
                  {sessions.map((session) => {
                    const status = STATUS_CONFIG[session.statut]
                    return (
                      <div
                        key={session.id}
                        className="p-4 rounded-xl"
                        style={{ border: '1px solid #e5e7eb', background: session.statut === 'OPEN' ? '#f0fdf4' : 'white' }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold text-gray-800 text-sm">{session.module.nom}</p>
                            <p className="text-xs text-gray-500">
                              {session.module.filiere?.code} — {session.salle?.nom || 'Salle N/A'}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {format(new Date(session.dateDebut), 'dd MMM HH:mm', { locale: fr })}
                            </p>
                          </div>
                          <Chip
                            label={status.label}
                            size="small"
                            style={{ background: status.bg, color: status.color, fontWeight: 600 }}
                          />
                        </div>
                        <div className="flex gap-2 mt-3">
                          <SessionAction session={session} onOpen={openMutation.mutate} onClose={closeMutation.mutate} />
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block">
                  <TableContainer component={Paper} elevation={0} style={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                    <Table>
                      <TableHead>
                        <TableRow style={{ background: '#f8fafc' }}>
                          <TableCell style={{ fontWeight: 700, color: '#374151' }}>Module</TableCell>
                          <TableCell style={{ fontWeight: 700, color: '#374151' }}>Filière</TableCell>
                          <TableCell style={{ fontWeight: 700, color: '#374151' }}>Salle</TableCell>
                          <TableCell style={{ fontWeight: 700, color: '#374151' }}>Date</TableCell>
                          <TableCell style={{ fontWeight: 700, color: '#374151' }}>Statut</TableCell>
                          <TableCell style={{ fontWeight: 700, color: '#374151' }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {sessions.map((session) => {
                          const status = STATUS_CONFIG[session.statut]
                          return (
                            <TableRow
                              key={session.id}
                              style={{
                                background: session.statut === 'OPEN' ? '#f0fdf4' : 'transparent',
                                transition: 'background 0.2s',
                              }}
                            >
                              <TableCell>
                                <span style={{ fontWeight: 600, color: '#1f2937' }}>{session.module.nom}</span>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={session.module.filiere?.code || '—'}
                                  size="small"
                                  style={{ background: '#dbeafe', color: '#1e40af', fontSize: '0.75rem' }}
                                />
                              </TableCell>
                              <TableCell style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                                {session.salle?.nom || '—'}
                              </TableCell>
                              <TableCell style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                                {format(new Date(session.dateDebut), 'dd/MM HH:mm', { locale: fr })}
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={status.label}
                                  size="small"
                                  style={{ background: status.bg, color: status.color, fontWeight: 600 }}
                                />
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <SessionAction session={session} onOpen={openMutation.mutate} onClose={closeMutation.mutate} />
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Snackbar
        open={!!snack}
        autoHideDuration={3000}
        onClose={() => setSnack('')}
        message={snack}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </div>
  )
}

function SessionAction({
  session,
  onOpen,
  onClose,
}: {
  session: CourseSession
  onOpen: (id: string) => void
  onClose: (id: string) => void
}) {
  if (session.statut === 'PLANNED') {
    return (
      <Tooltip title="Démarrer la séance">
        <Button
          size="small"
          variant="contained"
          startIcon={<Play className="w-4 h-4" />}
          onClick={() => onOpen(session.id)}
          style={{ background: '#0f2e5c', borderRadius: '8px', fontSize: '0.75rem' }}
        >
          Ouvrir
        </Button>
      </Tooltip>
    )
  }
  if (session.statut === 'OPEN') {
    return (
      <>
        <Link to={`/seances/${session.id}/live`} style={{ textDecoration: 'none' }}>
          <Button
            size="small"
            variant="contained"
            startIcon={<Eye className="w-4 h-4" />}
            style={{ background: '#10b981', borderRadius: '8px', fontSize: '0.75rem' }}
          >
            Voir en direct
          </Button>
        </Link>
        <Tooltip title="Clôturer la séance">
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => onClose(session.id)}
            style={{ borderRadius: '8px', fontSize: '0.75rem' }}
          >
            Clôturer
          </Button>
        </Tooltip>
      </>
    )
  }
  return (
    <Link to={`/modules/${session.module.id}/stats`} style={{ textDecoration: 'none' }}>
      <Button
        size="small"
        variant="outlined"
        startIcon={<BarChart3 className="w-4 h-4" />}
        style={{ borderRadius: '8px', fontSize: '0.75rem', color: '#6b7280', borderColor: '#d1d5db' }}
      >
        Résultats
      </Button>
    </Link>
  )
}
