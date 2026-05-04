import { useState } from 'react'
import {
  Users, UserCheck, UserX, AlertTriangle, TrendingUp, Calendar,
  GraduationCap, BookOpen, BarChart3, Play, Eye, CheckCircle2,
  Radio, ChevronRight, Zap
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
const COLORS_PIE = ['#10b981', '#f43f5e']

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  PLANNED: { label: 'Planifiée', className: 'badge-planned' },
  OPEN:    { label: 'En cours',  className: 'badge-open'    },
  CLOSED:  { label: 'Terminée', className: 'badge-closed'  },
}

// ─── Custom Tooltip for charts ────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ color: entry.color }} className="chart-tooltip-value">
          {entry.name}: <strong>{entry.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user) as Teacher | null
  const queryClient = useQueryClient()
  const [toast, setToast] = useState('')

  const { data: sessionsPage, isLoading, isError } = useQuery({
    queryKey: ['sessions', 'all'],
    queryFn: () => sessionsApi.list(),
  })

  const openMutation = useMutation({
    mutationFn: (id: string) => sessionsApi.open(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
      setToast('Séance ouverte avec succès')
      setTimeout(() => setToast(''), 3000)
    },
  })

  const closeMutation = useMutation({
    mutationFn: (id: string) => sessionsApi.close(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
      setToast('Séance clôturée')
      setTimeout(() => setToast(''), 3000)
    },
  })

  const sessions: CourseSession[] = sessionsPage?.content ?? []
  const openSessions    = sessions.filter((s) => s.statut === 'OPEN')
  const plannedSessions = sessions.filter((s) => s.statut === 'PLANNED')
  const closedSessions  = sessions.filter((s) => s.statut === 'CLOSED')

  const presenceDistribution = [
    { name: 'Présents', value: openSessions.length > 0 ? openSessions.length * 42 : 42 },
    { name: 'Absents',  value: openSessions.length > 0 ? openSessions.length * 8  : 8  },
  ]

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  const userFullName = user ? `${user.prenom} ${user.nom}` : ''
  const initials = userFullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

  const stats = [
    { label: 'Total Séances', value: sessions.length,       icon: BarChart3,    accent: '#3b82f6', bg: 'rgba(59,130,246,0.08)'  },
    { label: 'En cours',      value: openSessions.length,   icon: Radio,        accent: '#10b981', bg: 'rgba(16,185,129,0.08)'  },
    { label: 'Planifiées',    value: plannedSessions.length, icon: BookOpen,     accent: '#f59e0b', bg: 'rgba(245,158,11,0.08)'  },
    { label: 'Terminées',     value: closedSessions.length,  icon: CheckCircle2, accent: '#8b5cf6', bg: 'rgba(139,92,246,0.08)'  },
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        .db-root {
          font-family: 'DM Sans', sans-serif;
          background: #f6f7fb;
          min-height: 100vh;
          color: #1a1f36;
        }

        /* ── Hero Banner ── */
        .db-hero {
          background: linear-gradient(135deg, #0c1e45 0%, #132f6b 60%, #1a4080 100%);
          padding: 32px 32px 56px;
          position: relative;
          overflow: hidden;
        }
        .db-hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 80% at 80% 20%, rgba(200,150,12,0.12) 0%, transparent 60%),
            radial-gradient(ellipse 40% 60% at 10% 90%, rgba(59,130,246,0.1) 0%, transparent 50%);
          pointer-events: none;
        }
        .db-hero-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 20px;
          position: relative;
          z-index: 1;
        }
        .db-avatar {
          width: 88px; height: 88px;
          border-radius: 50%;
          border: 3px solid rgba(200,150,12,0.7);
          background: rgba(255,255,255,0.12);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif;
          font-size: 1.75rem; font-weight: 700;
          color: #fff;
          box-shadow: 0 8px 32px rgba(0,0,0,0.25);
          flex-shrink: 0;
        }
        .db-hero-name {
          font-family: 'Syne', sans-serif;
          font-size: 1.5rem; font-weight: 700;
          color: #fff; margin: 0;
        }
        .db-hero-sub {
          font-size: 0.875rem; color: rgba(255,255,255,0.65);
          margin: 2px 0 0; font-weight: 400;
        }
        .db-hero-date {
          font-size: 0.78rem; color: rgba(255,255,255,0.45);
          display: flex; align-items: center; gap: 6px; margin-top: 8px;
        }

        /* ── Content Wrapper ── */
        .db-content {
          max-width: 1200px;
          margin: -28px auto 0;
          padding: 0 24px 48px;
          position: relative;
          z-index: 2;
        }

        /* ── Alert bar ── */
        .db-alert {
          display: flex; align-items: center; gap: 12px;
          background: #fff;
          border: 1px solid #bfdbfe;
          border-left: 4px solid #3b82f6;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 20px;
          font-size: 0.875rem; color: #1e40af;
          box-shadow: 0 2px 12px rgba(59,130,246,0.08);
        }
        .db-alert-live {
          display: flex; align-items: center; gap: 6px;
          font-weight: 600;
        }
        .live-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: #10b981;
          animation: pulse-dot 1.5s infinite;
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
        .db-error {
          background: #fff1f2; border: 1px solid #fecdd3; border-left: 4px solid #f43f5e;
          border-radius: 12px; padding: 14px 18px; margin-bottom: 20px;
          font-size: 0.875rem; color: #be123c;
        }

        /* ── Stats Grid ── */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        @media (max-width: 900px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 480px) { .stats-grid { grid-template-columns: 1fr 1fr; } }

        .stat-card {
          background: #fff;
          border-radius: 16px;
          padding: 20px;
          border: 1px solid rgba(0,0,0,0.05);
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
          display: flex; align-items: center; justify-content: space-between;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
        }
        .stat-label {
          font-size: 0.75rem; font-weight: 500;
          color: #6b7280; letter-spacing: 0.04em;
          text-transform: uppercase; margin-bottom: 4px;
        }
        .stat-value {
          font-family: 'Syne', sans-serif;
          font-size: 2rem; font-weight: 800;
          line-height: 1;
        }
        .stat-icon-wrap {
          width: 48px; height: 48px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }

        /* ── Charts Row ── */
        .charts-row {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 20px;
          margin-bottom: 20px;
        }
        @media (max-width: 1024px) { .charts-row { grid-template-columns: 1fr; } }

        .card {
          background: #fff;
          border-radius: 16px;
          border: 1px solid rgba(0,0,0,0.05);
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
          padding: 24px;
        }
        .card-title {
          font-family: 'Syne', sans-serif;
          font-size: 1rem; font-weight: 700;
          color: #0c1e45; margin: 0 0 20px;
          display: flex; align-items: center; gap: 8px;
        }
        .card-title-icon {
          width: 28px; height: 28px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }

        /* chart tooltip */
        .chart-tooltip {
          background: #1a1f36; border-radius: 10px;
          padding: 10px 14px; font-size: 0.8rem; color: #fff;
          box-shadow: 0 8px 24px rgba(0,0,0,0.2);
        }
        .chart-tooltip-label { color: rgba(255,255,255,0.6); margin-bottom: 4px; font-size: 0.75rem; }
        .chart-tooltip-value { margin: 2px 0; }

        /* donut legend */
        .donut-legend {
          display: flex; justify-content: center; gap: 20px; margin-top: 16px;
        }
        .donut-legend-item {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.8rem; color: #6b7280; font-weight: 500;
        }
        .donut-legend-dot {
          width: 10px; height: 10px; border-radius: 50%;
        }

        /* ── Sessions Table Card ── */
        .sessions-card { margin-bottom: 0; }
        .sessions-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 20px;
        }
        .sessions-count {
          font-size: 0.8rem; color: #9ca3af; background: #f3f4f6;
          padding: 4px 10px; border-radius: 20px; font-weight: 500;
        }

        /* Table */
        .db-table { width: 100%; border-collapse: collapse; }
        .db-table th {
          text-align: left; font-size: 0.72rem;
          font-weight: 600; color: #9ca3af;
          letter-spacing: 0.06em; text-transform: uppercase;
          padding: 0 16px 12px; border-bottom: 1px solid #f0f0f4;
        }
        .db-table td {
          padding: 14px 16px;
          border-bottom: 1px solid #f6f7fb;
          vertical-align: middle;
          font-size: 0.875rem;
        }
        .db-table tr:last-child td { border-bottom: none; }
        .db-table tr { transition: background 0.15s; }
        .db-table tr:hover td { background: #fafbff; }
        .db-table tr.row-open td { background: rgba(16,185,129,0.04); }
        .db-table tr.row-open:hover td { background: rgba(16,185,129,0.07); }

        .cell-module { font-weight: 600; color: #1a1f36; }
        .cell-meta { font-size: 0.78rem; color: #9ca3af; margin-top: 2px; }
        .cell-muted { color: #9ca3af; }

        /* Badges */
        .badge {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 0.72rem; font-weight: 600;
          padding: 3px 10px; border-radius: 20px;
          letter-spacing: 0.02em;
        }
        .badge-planned { background: #dbeafe; color: #1e40af; }
        .badge-open    { background: #d1fae5; color: #065f46; }
        .badge-closed  { background: #f3f4f6; color: #6b7280; }
        .badge-open .badge-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #10b981; animation: pulse-dot 1.5s infinite;
        }

        /* Filière chip */
        .filiere-chip {
          display: inline-block; font-size: 0.72rem; font-weight: 600;
          background: #ede9fe; color: #5b21b6;
          padding: 3px 8px; border-radius: 6px;
        }

        /* Action Buttons */
        .btn {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 0.78rem; font-weight: 600; font-family: 'DM Sans', sans-serif;
          padding: 7px 14px; border-radius: 8px; border: none;
          cursor: pointer; transition: all 0.15s; text-decoration: none;
          white-space: nowrap;
        }
        .btn-primary {
          background: #0c1e45; color: #fff;
        }
        .btn-primary:hover { background: #132f6b; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(12,30,69,0.25); }
        .btn-live {
          background: #10b981; color: #fff;
        }
        .btn-live:hover { background: #059669; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(16,185,129,0.3); }
        .btn-ghost {
          background: transparent; color: #6b7280;
          border: 1px solid #e5e7eb;
        }
        .btn-ghost:hover { background: #f9fafb; border-color: #d1d5db; }
        .btn-danger {
          background: transparent; color: #f43f5e;
          border: 1px solid #fecdd3;
        }
        .btn-danger:hover { background: #fff1f2; }

        /* Mobile cards */
        .mobile-session-card {
          background: #fff; border-radius: 14px;
          border: 1px solid #f0f0f4;
          padding: 16px; margin-bottom: 12px;
        }
        .mobile-session-card.is-open {
          border-color: rgba(16,185,129,0.3);
          background: rgba(16,185,129,0.02);
        }
        .mobile-actions { display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; }

        /* Empty state */
        .empty-state {
          text-align: center; padding: 60px 20px;
          color: #9ca3af;
        }
        .empty-icon {
          width: 56px; height: 56px; border-radius: 16px;
          background: #f3f4f6;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 16px;
        }
        .empty-title { font-size: 0.95rem; font-weight: 600; color: #6b7280; margin-bottom: 4px; }
        .empty-sub { font-size: 0.82rem; }

        /* Loading */
        .loading-state {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; padding: 60px 20px; gap: 14px; color: #9ca3af;
        }
        .spinner {
          width: 32px; height: 32px; border: 3px solid #e5e7eb;
          border-top-color: #0c1e45; border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Toast */
        .toast {
          position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
          background: #1a1f36; color: #fff; font-size: 0.85rem;
          padding: 12px 24px; border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.2);
          display: flex; align-items: center; gap: 8px;
          animation: toast-in 0.3s ease;
          z-index: 9999;
        }
        @keyframes toast-in {
          from { opacity: 0; transform: translateX(-50%) translateY(12px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }

        /* Responsive hidden */
        .desktop-only { display: table; }
        .mobile-only  { display: none; }
        @media (max-width: 768px) {
          .desktop-only { display: none; }
          .mobile-only  { display: block; }
          .db-hero { padding: 24px 20px 48px; }
          .db-content { padding: 0 16px 40px; }
        }
      `}</style>

      <div className="db-root">
        {/* ── Hero ── */}
        <div className="db-hero">
          <div className="db-hero-inner">
            <div className="db-avatar">{initials}</div>
            <div>
              <h1 className="db-hero-name">{userFullName}</h1>
              <p className="db-hero-sub">{user?.grade || 'Enseignant'} · {user?.departement || 'FST Marrakech'}</p>
              <div className="db-hero-date">
                <Calendar size={13} />
                {today}
              </div>
            </div>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="db-content">
          {isError && (
            <div className="db-error">
              Impossible de charger les séances. Vérifiez votre connexion.
            </div>
          )}

          {openSessions.length > 0 && (
            <div className="db-alert">
              <Eye size={16} style={{ flexShrink: 0 }} />
              <span className="db-alert-live">
                <span className="live-dot" />
                {openSessions.length} séance{openSessions.length > 1 ? 's' : ''} en cours
              </span>
              <span style={{ color: '#374151' }}>— Suivez les présences en temps réel.</span>
            </div>
          )}

          {/* ── Stats ── */}
          <div className="stats-grid">
            {stats.map((stat, i) => {
              const Icon = stat.icon
              return (
                <div className="stat-card" key={i}>
                  <div>
                    <p className="stat-label">{stat.label}</p>
                    <p className="stat-value" style={{ color: stat.accent }}>
                      {isLoading ? '—' : stat.value}
                    </p>
                  </div>
                  <div className="stat-icon-wrap" style={{ background: stat.bg }}>
                    <Icon size={22} color={stat.accent} />
                  </div>
                </div>
              )
            })}
          </div>

          {/* ── Charts ── */}
          <div className="charts-row">
            {/* Bar Chart */}
            <div className="card">
              <p className="card-title">
                <span className="card-title-icon" style={{ background: 'rgba(59,130,246,0.1)' }}>
                  <BarChart3 size={14} color="#3b82f6" />
                </span>
                Évolution Hebdomadaire des Présences
              </p>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={weeklyData} barCategoryGap="35%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f4" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <ReTooltip content={<CustomTooltip />} />
                  <Bar dataKey="present" fill="#10b981" name="Présents" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="absent"  fill="#f43f5e" name="Absents"  radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Donut */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <p className="card-title">
                <span className="card-title-icon" style={{ background: 'rgba(16,185,129,0.1)' }}>
                  <Users size={14} color="#10b981" />
                </span>
                Distribution Présences
              </p>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={presenceDistribution}
                    cx="50%" cy="50%"
                    innerRadius={54} outerRadius={78}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {presenceDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS_PIE[index]} />
                    ))}
                  </Pie>
                  <ReTooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-legend">
                <div className="donut-legend-item">
                  <div className="donut-legend-dot" style={{ background: '#10b981' }} />
                  Présents
                </div>
                <div className="donut-legend-item">
                  <div className="donut-legend-dot" style={{ background: '#f43f5e' }} />
                  Absents
                </div>
              </div>
            </div>
          </div>

          {/* ── Monthly Trend ── */}
          <div className="card" style={{ marginBottom: 20 }}>
            <p className="card-title">
              <span className="card-title-icon" style={{ background: 'rgba(245,158,11,0.1)' }}>
                <TrendingUp size={14} color="#f59e0b" />
              </span>
              Tendance Mensuelle du Taux de Présence
            </p>
            <ResponsiveContainer width="100%" height={190}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f4" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <YAxis domain={[70, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <ReTooltip content={<CustomTooltip />} />
                <Line
                  type="monotone" dataKey="taux" stroke="#0c1e45" strokeWidth={2.5}
                  dot={{ r: 5, fill: '#c8960c', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 7, fill: '#c8960c' }}
                  name="Taux (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* ── Sessions Table ── */}
          <div className="card sessions-card">
            <div className="sessions-header">
              <p className="card-title" style={{ margin: 0 }}>
                <span className="card-title-icon" style={{ background: 'rgba(12,30,69,0.06)' }}>
                  <BookOpen size={14} color="#0c1e45" />
                </span>
                Gestion des Séances
              </p>
              {!isLoading && (
                <span className="sessions-count">{sessions.length} séance{sessions.length > 1 ? 's' : ''}</span>
              )}
            </div>

            {isLoading ? (
              <div className="loading-state">
                <div className="spinner" />
                <span style={{ fontSize: '0.85rem' }}>Chargement des séances…</span>
              </div>
            ) : sessions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <GraduationCap size={24} color="#d1d5db" />
                </div>
                <p className="empty-title">Aucune séance disponible</p>
                <p className="empty-sub">Les séances planifiées apparaîtront ici.</p>
              </div>
            ) : (
              <>
                {/* Mobile */}
                <div className="mobile-only">
                  {sessions.map((session) => {
                    const status = STATUS_CONFIG[session.statut]
                    return (
                      <div key={session.id} className={`mobile-session-card ${session.statut === 'OPEN' ? 'is-open' : ''}`}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <p style={{ fontWeight: 600, color: '#1a1f36', margin: '0 0 3px' }}>{session.module.nom}</p>
                            <p style={{ fontSize: '0.78rem', color: '#9ca3af', margin: 0 }}>
                              {session.module.filiere?.code} · {session.salle?.nom || 'Salle N/A'}
                            </p>
                            <p style={{ fontSize: '0.75rem', color: '#c4c9d8', margin: '4px 0 0' }}>
                              {format(new Date(session.dateDebut), 'dd MMM HH:mm', { locale: fr })}
                            </p>
                          </div>
                          <span className={`badge ${status.className}`}>
                            {session.statut === 'OPEN' && <span className="badge-dot" />}
                            {status.label}
                          </span>
                        </div>
                        <div className="mobile-actions">
                          <SessionAction session={session} onOpen={openMutation.mutate} onClose={closeMutation.mutate} />
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Desktop */}
                <div className="desktop-only" style={{ width: '100%' }}>
                  <table className="db-table">
                    <thead>
                      <tr>
                        <th>Module</th>
                        <th>Filière</th>
                        <th>Salle</th>
                        <th>Date</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((session) => {
                        const status = STATUS_CONFIG[session.statut]
                        return (
                          <tr key={session.id} className={session.statut === 'OPEN' ? 'row-open' : ''}>
                            <td>
                              <p className="cell-module">{session.module.nom}</p>
                            </td>
                            <td>
                              <span className="filiere-chip">{session.module.filiere?.code || '—'}</span>
                            </td>
                            <td className="cell-muted">{session.salle?.nom || '—'}</td>
                            <td className="cell-muted">
                              {format(new Date(session.dateDebut), 'dd/MM · HH:mm', { locale: fr })}
                            </td>
                            <td>
                              <span className={`badge ${status.className}`}>
                                {session.statut === 'OPEN' && <span className="badge-dot" />}
                                {status.label}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <SessionAction session={session} onOpen={openMutation.mutate} onClose={closeMutation.mutate} />
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div className="toast">
            <CheckCircle2 size={15} color="#10b981" />
            {toast}
          </div>
        )}
      </div>
    </>
  )
}

function SessionAction({
  session, onOpen, onClose,
}: {
  session: CourseSession
  onOpen: (id: string) => void
  onClose: (id: string) => void
}) {
  if (session.statut === 'PLANNED') {
    return (
      <button className="btn btn-primary" onClick={() => onOpen(session.id)}>
        <Play size={13} /> Ouvrir
      </button>
    )
  }
  if (session.statut === 'OPEN') {
    return (
      <>
        <Link to={`/seances/${session.id}/live`} className="btn btn-live">
          <Eye size={13} /> Voir en direct
        </Link>
        <button className="btn btn-danger" onClick={() => onClose(session.id)}>
          Clôturer
        </button>
      </>
    )
  }
  return (
    <Link to={`/modules/${session.module.id}/stats`} className="btn btn-ghost">
      <BarChart3 size={13} /> Résultats
    </Link>
  )
}