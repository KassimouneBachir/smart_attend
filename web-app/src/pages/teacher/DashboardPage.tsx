import { useState } from 'react'
import {
  Users, TrendingUp, Calendar,
  BookOpen, BarChart3, Play, Eye, CheckCircle2, Radio,
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, ResponsiveContainer,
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
const PIE_COLORS = ['#059669', '#E11D48']

const STATUS: Record<string, { label: string; cls: string }> = {
  PLANNED: { label: 'Planifiée', cls: 'badge-info'    },
  OPEN:    { label: 'En cours',  cls: 'badge-success' },
  CLOSED:  { label: 'Terminée', cls: 'badge-neutral'  },
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((e: any, i: number) => (
        <p key={i} style={{ color: e.color }} className="chart-tooltip-value">
          {e.name}: <strong>{e.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const user        = useAuthStore((s) => s.user) as Teacher | null
  const queryClient = useQueryClient()
  const [toast, setToast] = useState('')

  const { data: sessionsPage, isLoading, isError } = useQuery({
    queryKey: ['sessions', 'all'],
    queryFn:  () => sessionsApi.list(),
  })

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const openMutation = useMutation({
    mutationFn: (id: string) => sessionsApi.open(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['sessions'] }); showToast('Séance ouverte avec succès') },
  })
  const closeMutation = useMutation({
    mutationFn: (id: string) => sessionsApi.close(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['sessions'] }); showToast('Séance clôturée') },
  })

  const sessions       = sessionsPage?.content ?? [] as CourseSession[]
  const openSessions   = sessions.filter(s => s.statut === 'OPEN')
  const plannedSessions = sessions.filter(s => s.statut === 'PLANNED')
  const closedSessions  = sessions.filter(s => s.statut === 'CLOSED')

  const pieData = [
    { name: 'Présents', value: openSessions.length > 0 ? openSessions.length * 42 : 42 },
    { name: 'Absents',  value: openSessions.length > 0 ? openSessions.length * 8  : 8  },
  ]

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
  const userFullName = user ? `${user.prenom} ${user.nom}` : ''
  const initials     = userFullName.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase()

  const statCards = [
    { label: 'Total',      value: sessions.length,        icon: BarChart3,    color: '#2563EB', bg: '#EFF6FF' },
    { label: 'En cours',   value: openSessions.length,    icon: Radio,        color: '#059669', bg: '#ECFDF5' },
    { label: 'Planifiées', value: plannedSessions.length, icon: BookOpen,     color: '#D97706', bg: '#FFFBEB' },
    { label: 'Terminées',  value: closedSessions.length,  icon: CheckCircle2, color: '#7C3AED', bg: '#F5F3FF' },
  ]

  return (
    <>
      <style>{`
        .db-root { animation: fade-up 0.35s ease both; }

        /* ── Hero ── */
        .db-hero {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-700) 60%, #132d6a 100%);
          border-radius: var(--r-xl);
          padding: 28px 28px 52px;
          position: relative; overflow: hidden;
          margin-bottom: -28px;
        }
        .db-hero::before {
          content: '';
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse 60% 80% at 85% 15%, rgba(200,150,12,0.14) 0%, transparent 65%),
            radial-gradient(ellipse 40% 50% at 5% 90%, rgba(59,94,166,0.16) 0%, transparent 55%);
          pointer-events: none;
        }
        .db-hero-inner {
          display: flex; align-items: center; gap: 18px;
          position: relative; z-index: 1;
        }
        .db-avatar {
          width: 72px; height: 72px; border-radius: 20px;
          border: 2px solid rgba(200,150,12,0.55);
          background: rgba(255,255,255,0.1);
          font-size: 1.5rem; font-weight: 800; color: #fff;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 28px rgba(0,0,0,0.22);
          flex-shrink: 0; letter-spacing: -0.02em;
          backdrop-filter: blur(4px);
        }
        .db-hero-name {
          font-size: 1.3rem; font-weight: 800;
          color: #fff; letter-spacing: -0.02em; margin-bottom: 2px;
        }
        .db-hero-sub  { font-size: 0.82rem; color: rgba(255,255,255,0.6); margin-bottom: 8px; }
        .db-hero-date {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 0.72rem; color: rgba(255,255,255,0.38);
          background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1);
          padding: 4px 10px; border-radius: var(--r-full);
        }

        /* ── Stats ── */
        .db-stats {
          position: relative; z-index: 2;
          display: grid; grid-template-columns: repeat(4,1fr); gap: 14px;
          margin-bottom: 20px;
        }
        @media (max-width: 900px) { .db-stats { grid-template-columns: repeat(2,1fr); } }

        .db-stat {
          background: var(--surface);
          border-radius: var(--r-lg); border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow);
          padding: 18px;
          display: flex; align-items: center; justify-content: space-between;
          transition: transform var(--t) var(--ease), box-shadow var(--t) var(--ease);
        }
        .db-stat:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
        .db-stat-label { font-size: 0.68rem; font-weight: 700; color: var(--text-3); letter-spacing: 0.07em; text-transform: uppercase; margin-bottom: 4px; }
        .db-stat-value { font-size: 1.9rem; font-weight: 800; letter-spacing: -0.03em; line-height: 1; }
        .db-stat-icon  { width: 44px; height: 44px; border-radius: var(--r); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

        /* ── Charts ── */
        .db-charts { display: grid; grid-template-columns: 1fr 300px; gap: 16px; margin-bottom: 16px; }
        @media (max-width: 1024px) { .db-charts { grid-template-columns: 1fr; } }

        .db-card {
          background: var(--surface);
          border-radius: var(--r-lg); border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-sm); padding: 22px;
        }
        .db-card-title {
          font-size: 0.875rem; font-weight: 700; color: var(--text-1);
          letter-spacing: -0.01em; margin-bottom: 18px;
          display: flex; align-items: center; gap: 8px;
        }
        .db-card-title-icon {
          width: 26px; height: 26px; border-radius: var(--r-sm);
          display: flex; align-items: center; justify-content: center;
        }

        /* ── Alert ── */
        .db-alert {
          display: flex; align-items: center; gap: 10px;
          background: var(--info-bg);
          border: 1px solid rgba(37,99,235,0.18); border-left: 3px solid var(--info);
          border-radius: var(--r); padding: 12px 16px;
          margin-bottom: 18px;
          font-size: 0.82rem; color: var(--info-text); font-weight: 500;
        }

        /* ── Sessions table ── */
        .db-sessions { margin-bottom: 0; }
        .db-sessions-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 18px;
        }
        .db-count {
          font-size: 0.72rem; font-weight: 600; color: var(--text-3);
          background: var(--surface-2); border: 1px solid var(--border);
          padding: 3px 10px; border-radius: var(--r-full);
        }

        .db-table { width: 100%; border-collapse: collapse; }
        .db-table th {
          text-align: left; font-size: 0.67rem; font-weight: 700;
          color: var(--text-3); letter-spacing: 0.09em; text-transform: uppercase;
          padding: 0 14px 12px; border-bottom: 1px solid var(--border);
        }
        .db-table td { padding: 14px; font-size: 0.875rem; border-bottom: 1px solid #f8fafc; vertical-align: middle; }
        .db-table tr:last-child td { border-bottom: none; }
        .db-table tbody tr { transition: background var(--t-fast) var(--ease); }
        .db-table tbody tr:hover td { background: var(--surface-2); }
        .db-table tbody tr.row-open td { background: rgba(5,150,105,0.03); }

        .cell-module { font-weight: 700; color: var(--text-1); margin-bottom: 2px; font-size: 0.875rem; }
        .cell-meta   { font-size: 0.72rem; color: var(--text-3); }
        .filiere-chip {
          display: inline-block; font-size: 0.68rem; font-weight: 700;
          background: #F5F3FF; color: #5B21B6;
          padding: 2px 8px; border-radius: var(--r-xs);
        }

        /* Badge planned override */
        .badge-open-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--success); animation: pulse-dot 1.5s ease infinite; display: inline-block;
        }

        /* Mobile cards */
        .mobile-session {
          background: var(--surface); border-radius: var(--r-lg);
          border: 1px solid var(--border-subtle);
          padding: 16px; margin-bottom: 10px;
          transition: box-shadow var(--t) var(--ease);
        }
        .mobile-session.is-open {
          border-color: rgba(5,150,105,0.2);
          background: rgba(5,150,105,0.015);
        }
        .mobile-actions { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }

        .desktop-table { display: table; width: 100%; }
        .mobile-list   { display: none; }
        @media (max-width: 768px) {
          .desktop-table { display: none; }
          .mobile-list   { display: block; }
          .db-hero { border-radius: var(--r-lg); padding: 20px 20px 44px; }
        }

        @keyframes fade-up {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-dot {
          0%,100% { opacity:1; transform:scale(1); }
          50%      { opacity:.4; transform:scale(.72); }
        }
      `}</style>

      <div className="db-root">
        {/* Hero */}
        <div className="db-hero">
          <div className="db-hero-inner">
            <div className="db-avatar">{initials}</div>
            <div>
              <h1 className="db-hero-name">{userFullName}</h1>
              <p className="db-hero-sub">{user?.grade || 'Enseignant'} · {user?.departement || 'FST Marrakech'}</p>
              <span className="db-hero-date">
                <Calendar size={12} /> {today}
              </span>
            </div>
          </div>
        </div>

        {/* Spacer for z-index overlap */}
        <div style={{ height: 10 }} />

        {/* Stats */}
        <div className="db-stats">
          {statCards.map(({ label, value, icon: Icon, color, bg }) => (
            <div className="db-stat" key={label}>
              <div>
                <p className="db-stat-label">{label}</p>
                <p className="db-stat-value" style={{ color }}>
                  {isLoading ? '—' : value}
                </p>
              </div>
              <div className="db-stat-icon" style={{ background: bg }}>
                <Icon size={20} color={color} />
              </div>
            </div>
          ))}
        </div>

        {/* Alert */}
        {isError && (
          <div className="db-alert" style={{ background: 'var(--danger-bg)', borderLeftColor: 'var(--danger)', color: 'var(--danger-text)', border: '1px solid rgba(225,29,72,0.18)', borderLeft: '3px solid var(--danger)' }}>
            Impossible de charger les séances. Vérifiez votre connexion.
          </div>
        )}
        {openSessions.length > 0 && (
          <div className="db-alert">
            <Radio size={15} />
            <strong>{openSessions.length} séance{openSessions.length > 1 ? 's' : ''} en cours</strong>
            &nbsp;— Suivez les présences en temps réel.
          </div>
        )}

        {/* Charts */}
        <div className="db-charts">
          {/* Bar chart */}
          <div className="db-card">
            <p className="db-card-title">
              <span className="db-card-title-icon" style={{ background: 'var(--info-bg)' }}>
                <BarChart3 size={13} color="var(--info)" />
              </span>
              Évolution hebdomadaire des présences
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weeklyData} barCategoryGap="38%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f4" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-3)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-3)' }} />
                <ReTooltip content={<ChartTooltip />} />
                <Bar dataKey="present" fill="#059669" name="Présents" radius={[5,5,0,0]} />
                <Bar dataKey="absent"  fill="#E11D48" name="Absents"  radius={[5,5,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Donut */}
          <div className="db-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <p className="db-card-title">
              <span className="db-card-title-icon" style={{ background: 'var(--success-bg)' }}>
                <Users size={13} color="var(--success)" />
              </span>
              Distribution présences
            </p>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <ReTooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-legend">
              <div className="donut-legend-item"><div className="donut-legend-dot" style={{ background: '#059669' }} />Présents</div>
              <div className="donut-legend-item"><div className="donut-legend-dot" style={{ background: '#E11D48' }} />Absents</div>
            </div>
          </div>
        </div>

        {/* Trend line */}
        <div className="db-card" style={{ marginBottom: 16 }}>
          <p className="db-card-title">
            <span className="db-card-title-icon" style={{ background: 'var(--warning-bg)' }}>
              <TrendingUp size={13} color="var(--warning)" />
            </span>
            Tendance mensuelle du taux de présence
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f4" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-3)' }} />
              <YAxis domain={[70,100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-3)' }} />
              <ReTooltip content={<ChartTooltip />} />
              <Line
                type="monotone" dataKey="taux" stroke="var(--primary)" strokeWidth={2.5}
                dot={{ r: 5, fill: '#C8960C', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 7, fill: '#C8960C' }}
                name="Taux (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sessions */}
        <div className="db-card db-sessions">
          <div className="db-sessions-header">
            <p className="section-title">Gestion des séances</p>
            {!isLoading && <span className="db-count">{sessions.length} séance{sessions.length > 1 ? 's' : ''}</span>}
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 0', gap: 12, color: 'var(--text-3)' }}>
              <div className="spinner" />
              <span style={{ fontSize: '0.82rem' }}>Chargement…</span>
            </div>
          ) : sessions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><BookOpen size={24} color="var(--text-3)" /></div>
              <p className="empty-state-title">Aucune séance disponible</p>
              <p className="empty-state-sub">Les séances planifiées apparaîtront ici.</p>
            </div>
          ) : (
            <>
              {/* Desktop */}
              <table className="db-table desktop-table">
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
                  {sessions.map(session => {
                    const s = STATUS[session.statut]
                    return (
                      <tr key={session.id} className={session.statut === 'OPEN' ? 'row-open' : ''}>
                        <td>
                          <p className="cell-module">{session.module.nom}</p>
                        </td>
                        <td>
                          <span className="filiere-chip">{session.module.filiere?.code || '—'}</span>
                        </td>
                        <td style={{ color: 'var(--text-3)' }}>{session.salle?.nom || '—'}</td>
                        <td style={{ color: 'var(--text-3)' }}>
                          {format(new Date(session.dateDebut), 'dd/MM · HH:mm', { locale: fr })}
                        </td>
                        <td>
                          <span className={`badge ${s.cls}`}>
                            {session.statut === 'OPEN' && <span className="badge-open-dot" />}
                            {s.label}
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

              {/* Mobile */}
              <div className="mobile-list">
                {sessions.map(session => {
                  const s = STATUS[session.statut]
                  return (
                    <div key={session.id} className={`mobile-session${session.statut === 'OPEN' ? ' is-open' : ''}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <p className="cell-module">{session.module.nom}</p>
                          <p className="cell-meta">
                            {session.module.filiere?.code} · {session.salle?.nom || 'Salle N/A'}
                          </p>
                          <p className="cell-meta" style={{ marginTop: 4 }}>
                            {format(new Date(session.dateDebut), 'dd MMM · HH:mm', { locale: fr })}
                          </p>
                        </div>
                        <span className={`badge ${s.cls}`}>
                          {session.statut === 'OPEN' && <span className="badge-open-dot" />}
                          {s.label}
                        </span>
                      </div>
                      <div className="mobile-actions">
                        <SessionAction session={session} onOpen={openMutation.mutate} onClose={closeMutation.mutate} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {/* Toast */}
        {toast && (
          <div className="toast">
            <CheckCircle2 size={14} color="#6ee7b7" />
            {toast}
          </div>
        )}
      </div>
    </>
  )
}

function SessionAction({ session, onOpen, onClose }: {
  session: CourseSession
  onOpen: (id: string) => void
  onClose: (id: string) => void
}) {
  if (session.statut === 'PLANNED') return (
    <button className="btn btn-primary" onClick={() => onOpen(session.id)}>
      <Play size={13} /> Ouvrir
    </button>
  )
  if (session.statut === 'OPEN') return (
    <>
      <Link to={`/seances/${session.id}/live`} className="btn btn-success">
        <Eye size={13} /> En direct
      </Link>
      <button className="btn btn-danger" onClick={() => onClose(session.id)}>Clôturer</button>
    </>
  )
  return (
    <Link to={`/modules/${session.module.id}/stats`} className="btn btn-ghost">
      <BarChart3 size={13} /> Résultats
    </Link>
  )
}
