import { useState, useMemo } from 'react'
import {
  Users, TrendingUp, Calendar, BookOpen, BarChart3,
  Play, Eye, CheckCircle2, Radio, ChevronDown, ChevronUp,
  GraduationCap, Clock, AlertTriangle, Layers,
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
import {
  MOCK_SESSIONS, MOCK_MODULES, MOCK_STUDENTS,
  MOCK_MODULE_STATS, type MockModuleStats,
} from '@/data/mock'

// ─── Static chart data ────────────────────────────────────────────────────────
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

// ─── Sub-components ───────────────────────────────────────────────────────────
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

function TauxBar({ taux }: { taux: number }) {
  const ok = taux >= 67
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 5, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{
          width: `${taux}%`, height: '100%', borderRadius: 99,
          background: ok ? 'linear-gradient(90deg,#059669,#34d399)' : 'linear-gradient(90deg,#E11D48,#fb7185)',
          transition: 'width .6s ease',
        }} />
      </div>
      <span className={`badge ${ok ? 'badge-success' : 'badge-danger'}`} style={{ minWidth: 44, justifyContent: 'center' }}>
        {taux}%
      </span>
    </div>
  )
}

// ─── Module card ──────────────────────────────────────────────────────────────
function ModuleCard({ moduleId, stats }: { moduleId: string; stats: MockModuleStats }) {
  const [expanded, setExpanded] = useState(false)
  const [tab, setTab]           = useState<'students' | 'stats'>('students')
  const mod      = MOCK_MODULES.find(m => m.id === moduleId)!
  const students = MOCK_STUDENTS[moduleId] ?? []
  const sessions = MOCK_SESSIONS.filter(s => s.module.id === moduleId)
  const open     = sessions.filter(s => s.statut === 'OPEN').length
  const planned  = sessions.filter(s => s.statut === 'PLANNED').length
  const closed   = sessions.filter(s => s.statut === 'CLOSED').length
  const atRisk   = stats.presencesParEtudiant.filter(p => p.taux < 67).length

  const taux = stats.tauxMoyen
  const tauxColor = taux >= 80 ? '#059669' : taux >= 67 ? '#D97706' : '#E11D48'
  const tauxBg    = taux >= 80 ? '#ECFDF5'  : taux >= 67 ? '#FFFBEB'  : '#FFF1F2'

  return (
    <div className="mod-card">
      {/* Header */}
      <div className="mod-card-header" onClick={() => setExpanded(v => !v)}>
        <div className="mod-card-left">
          <div className="mod-card-icon">
            <BookOpen size={18} color="var(--primary)" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
              <span className="mod-card-name">{mod.nom}</span>
              <span className="mod-code-chip">{mod.code}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="mod-meta-item">
                <GraduationCap size={11} /> {mod.filiere.nom}
              </span>
              <span className="mod-meta-item">
                <Clock size={11} /> {mod.volumeHoraire}h
              </span>
              <span className="mod-meta-item">
                <Users size={11} /> {students.length} étudiants
              </span>
            </div>
          </div>
        </div>

        <div className="mod-card-right">
          {/* Quick stats */}
          <div className="mod-quick-stats">
            <div className="mod-qs">
              <span className="mod-qs-val" style={{ color: '#059669' }}>{open}</span>
              <span className="mod-qs-label">Live</span>
            </div>
            <div className="mod-qs">
              <span className="mod-qs-val" style={{ color: '#2563EB' }}>{planned}</span>
              <span className="mod-qs-label">Plan.</span>
            </div>
            <div className="mod-qs">
              <span className="mod-qs-val" style={{ color: '#64748B' }}>{closed}</span>
              <span className="mod-qs-label">Term.</span>
            </div>
          </div>

          {/* Taux badge */}
          <div className="mod-taux-badge" style={{ background: tauxBg, color: tauxColor }}>
            {taux}%
          </div>

          <button className="mod-expand-btn" aria-label="Ouvrir">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ padding: '0 20px 4px' }}>
        <div style={{ height: 4, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{
            width: `${taux}%`, height: '100%', borderRadius: 99,
            background: `linear-gradient(90deg, ${tauxColor}, ${tauxColor}88)`,
            transition: 'width .8s ease',
          }} />
        </div>
      </div>

      {/* Expanded panel */}
      {expanded && (
        <div className="mod-panel">
          {/* Tabs */}
          <div className="mod-tabs">
            <button
              className={`mod-tab ${tab === 'students' ? 'active' : ''}`}
              onClick={() => setTab('students')}
            >
              <Users size={13} /> Étudiants ({students.length})
            </button>
            <button
              className={`mod-tab ${tab === 'stats' ? 'active' : ''}`}
              onClick={() => setTab('stats')}
            >
              <BarChart3 size={13} /> Statistiques
            </button>

            {atRisk > 0 && (
              <span className="mod-risk-chip">
                <AlertTriangle size={11} /> {atRisk} à risque
              </span>
            )}
          </div>

          {/* Students tab */}
          {tab === 'students' && (
            <div className="mod-students">
              <div className="mod-students-grid">
                {students.map(s => {
                  const sp = stats.presencesParEtudiant.find(p => p.etudiantId === s.id)
                  const taux = sp?.taux ?? 0
                  const initials = `${s.prenom[0]}${s.nom[0]}`.toUpperCase()
                  const ok = taux >= 67
                  return (
                    <div key={s.id} className={`student-item ${!ok ? 'student-item-risk' : ''}`}>
                      <div className="student-item-avatar" style={{
                        background: ok ? 'linear-gradient(135deg,#EFF6FF,#DBEAFE)' : 'linear-gradient(135deg,#FFF1F2,#FECDD3)',
                        color: ok ? '#2563EB' : '#E11D48',
                      }}>
                        {initials}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="student-item-name">{s.prenom} {s.nom}</p>
                        <p className="student-item-cne">{s.cne}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>
                          {sp?.count}/{stats.totalSeances}
                        </span>
                        <span className={`badge ${ok ? 'badge-success' : 'badge-danger'}`}>
                          {taux}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Stats tab */}
          {tab === 'stats' && (
            <div className="mod-stats-panel">
              {/* Summary row */}
              <div className="mod-stats-row">
                <div className="mod-stat-mini" style={{ borderColor: 'rgba(37,99,235,0.15)', background: '#EFF6FF' }}>
                  <Calendar size={16} color="#2563EB" />
                  <div>
                    <p className="mod-stat-mini-val" style={{ color: '#2563EB' }}>{sessions.length}</p>
                    <p className="mod-stat-mini-label">Séances total</p>
                  </div>
                </div>
                <div className="mod-stat-mini" style={{ borderColor: 'rgba(5,150,105,0.15)', background: '#ECFDF5' }}>
                  <Users size={16} color="#059669" />
                  <div>
                    <p className="mod-stat-mini-val" style={{ color: '#059669' }}>{students.length}</p>
                    <p className="mod-stat-mini-label">Étudiants</p>
                  </div>
                </div>
                <div className="mod-stat-mini" style={{ borderColor: `rgba(${taux >= 80 ? '5,150,105' : taux >= 67 ? '217,119,6' : '225,29,72'},0.15)`, background: tauxBg }}>
                  <TrendingUp size={16} color={tauxColor} />
                  <div>
                    <p className="mod-stat-mini-val" style={{ color: tauxColor }}>{taux}%</p>
                    <p className="mod-stat-mini-label">Taux moyen</p>
                  </div>
                </div>
                <div className="mod-stat-mini" style={{ borderColor: 'rgba(225,29,72,0.15)', background: '#FFF1F2' }}>
                  <AlertTriangle size={16} color="#E11D48" />
                  <div>
                    <p className="mod-stat-mini-val" style={{ color: '#E11D48' }}>{atRisk}</p>
                    <p className="mod-stat-mini-label">À risque</p>
                  </div>
                </div>
              </div>

              {/* Top/bottom students */}
              <div className="mod-stats-cols">
                <div>
                  <p className="mod-stats-subtitle" style={{ color: '#059669' }}>
                    <CheckCircle2 size={12} /> Meilleurs taux
                  </p>
                  {[...stats.presencesParEtudiant]
                    .sort((a, b) => b.taux - a.taux)
                    .slice(0, 5)
                    .map(p => (
                      <div key={p.etudiantId} className="mod-rank-row">
                        <span className="mod-rank-name">{p.prenom} {p.nom}</span>
                        <TauxBar taux={p.taux} />
                      </div>
                    ))
                  }
                </div>
                <div>
                  <p className="mod-stats-subtitle" style={{ color: '#E11D48' }}>
                    <AlertTriangle size={12} /> Taux critiques
                  </p>
                  {[...stats.presencesParEtudiant]
                    .sort((a, b) => a.taux - b.taux)
                    .slice(0, 5)
                    .map(p => (
                      <div key={p.etudiantId} className="mod-rank-row">
                        <span className="mod-rank-name">{p.prenom} {p.nom}</span>
                        <TauxBar taux={p.taux} />
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Session action ───────────────────────────────────────────────────────────
function SessionAction({ session, onOpen, onClose }: {
  session: CourseSession; onOpen: (id: string) => void; onClose: (id: string) => void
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

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function DashboardPage() {
  const user        = useAuthStore((s) => s.user) as Teacher | null
  const queryClient = useQueryClient()
  const [toast, setToast]           = useState('')
  const [activeModule, setActiveModule] = useState<string | null>(null)

  // Use mock sessions — swap with real API when backend is ready
  const { data: sessionsPage, isLoading, isError } = useQuery({
    queryKey: ['sessions', 'mock'],
    queryFn:  () => Promise.resolve({ content: MOCK_SESSIONS, totalElements: MOCK_SESSIONS.length, totalPages: 1, size: 50, number: 0 }),
    staleTime: Infinity,
  })

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const openMutation = useMutation({
    mutationFn: (_id: string) => Promise.resolve({} as CourseSession),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['sessions'] }); showToast('Séance ouverte') },
  })
  const closeMutation = useMutation({
    mutationFn: (_id: string) => Promise.resolve({} as CourseSession),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['sessions'] }); showToast('Séance clôturée') },
  })

  const allSessions  = sessionsPage?.content ?? [] as CourseSession[]
  const displaySessions = activeModule
    ? allSessions.filter(s => s.module.id === activeModule)
    : allSessions

  const openSessions    = allSessions.filter(s => s.statut === 'OPEN')
  const plannedSessions = allSessions.filter(s => s.statut === 'PLANNED')
  const closedSessions  = allSessions.filter(s => s.statut === 'CLOSED')

  const pieData = [
    { name: 'Présents', value: 86 },
    { name: 'Absents',  value: 14 },
  ]

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
  const userFullName = user ? `${user.prenom} ${user.nom}` : ''
  const initials     = userFullName.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase()

  const statCards = [
    { label: 'Total séances',  value: allSessions.length,        icon: BarChart3,    color: '#2563EB', bg: '#EFF6FF' },
    { label: 'En cours',       value: openSessions.length,       icon: Radio,        color: '#059669', bg: '#ECFDF5' },
    { label: 'Planifiées',     value: plannedSessions.length,    icon: BookOpen,     color: '#D97706', bg: '#FFFBEB' },
    { label: 'Terminées',      value: closedSessions.length,     icon: CheckCircle2, color: '#7C3AED', bg: '#F5F3FF' },
  ]

  const globalTaux = useMemo(() => {
    const vals = Object.values(MOCK_MODULE_STATS).map(s => s.tauxMoyen)
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
  }, [])

  return (
    <>
      <style>{`
        .db-root { animation: fade-up .35s ease both; }

        /* ── Hero ── */
        .db-hero {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-700) 60%, #132d6a 100%);
          border-radius: var(--r-xl);
          padding: 28px 28px 52px;
          position: relative; overflow: hidden; margin-bottom: -28px;
        }
        .db-hero::before {
          content:''; position:absolute; inset:0;
          background:
            radial-gradient(ellipse 60% 80% at 85% 15%, rgba(200,150,12,.14) 0%, transparent 65%),
            radial-gradient(ellipse 40% 50% at 5% 90%, rgba(59,94,166,.16) 0%, transparent 55%);
          pointer-events:none;
        }
        .db-hero-inner { display:flex; align-items:center; gap:18px; position:relative; z-index:1; }
        .db-avatar {
          width:72px; height:72px; border-radius:20px;
          border:2px solid rgba(200,150,12,.55); background:rgba(255,255,255,.1);
          font-size:1.5rem; font-weight:800; color:#fff;
          display:flex; align-items:center; justify-content:center;
          box-shadow:0 8px 28px rgba(0,0,0,.22); flex-shrink:0;
          letter-spacing:-.02em; backdrop-filter:blur(4px);
        }
        .db-hero-name { font-size:1.3rem; font-weight:800; color:#fff; letter-spacing:-.02em; margin-bottom:2px; }
        .db-hero-sub  { font-size:.82rem; color:rgba(255,255,255,.6); margin-bottom:8px; }
        .db-hero-date {
          display:inline-flex; align-items:center; gap:5px;
          font-size:.72rem; color:rgba(255,255,255,.38);
          background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.1);
          padding:4px 10px; border-radius:var(--r-full);
        }
        .db-hero-badge {
          margin-left:auto; flex-shrink:0;
          display:flex; flex-direction:column; align-items:center; gap:2px;
          background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.12);
          border-radius:var(--r-lg); padding:12px 16px;
        }
        .db-hero-badge-val  { font-size:1.6rem; font-weight:800; color:#fff; letter-spacing:-.03em; line-height:1; }
        .db-hero-badge-label { font-size:.65rem; color:rgba(255,255,255,.45); text-transform:uppercase; letter-spacing:.08em; }

        /* ── Stats ── */
        .db-stats {
          position:relative; z-index:2;
          display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:20px;
        }
        @media (max-width:900px) { .db-stats { grid-template-columns:repeat(2,1fr); } }
        .db-stat {
          background:var(--surface); border-radius:var(--r-lg); border:1px solid var(--border-subtle);
          box-shadow:var(--shadow); padding:18px;
          display:flex; align-items:center; justify-content:space-between;
          transition:transform var(--t) var(--ease), box-shadow var(--t) var(--ease);
        }
        .db-stat:hover { transform:translateY(-2px); box-shadow:var(--shadow-lg); }
        .db-stat-label { font-size:.67rem; font-weight:700; color:var(--text-3); letter-spacing:.07em; text-transform:uppercase; margin-bottom:4px; }
        .db-stat-value { font-size:1.9rem; font-weight:800; letter-spacing:-.03em; line-height:1; }
        .db-stat-icon  { width:44px; height:44px; border-radius:var(--r); display:flex; align-items:center; justify-content:center; flex-shrink:0; }

        /* ── Cards ── */
        .db-charts { display:grid; grid-template-columns:1fr 300px; gap:16px; margin-bottom:16px; }
        @media (max-width:1024px) { .db-charts { grid-template-columns:1fr; } }
        .db-card {
          background:var(--surface); border-radius:var(--r-lg); border:1px solid var(--border-subtle);
          box-shadow:var(--shadow-sm); padding:22px;
        }
        .db-card-title {
          font-size:.875rem; font-weight:700; color:var(--text-1); letter-spacing:-.01em;
          margin-bottom:18px; display:flex; align-items:center; gap:8px;
        }
        .db-card-title-icon { width:26px; height:26px; border-radius:var(--r-sm); display:flex; align-items:center; justify-content:center; }

        /* ── Alerts ── */
        .db-alert {
          display:flex; align-items:center; gap:10px;
          border-radius:var(--r); padding:12px 16px; margin-bottom:16px;
          font-size:.82rem; font-weight:500;
        }
        .db-alert-info   { background:var(--info-bg); border:1px solid rgba(37,99,235,.18); border-left:3px solid var(--info); color:var(--info-text); }
        .db-alert-danger { background:var(--danger-bg); border:1px solid rgba(225,29,72,.18); border-left:3px solid var(--danger); color:var(--danger-text); }

        /* ── Section header ── */
        .section-header {
          display:flex; align-items:center; justify-content:space-between;
          margin-bottom:14px;
        }
        .section-count {
          font-size:.72rem; font-weight:600; color:var(--text-3);
          background:var(--surface-2); border:1px solid var(--border);
          padding:3px 10px; border-radius:var(--r-full);
        }

        /* ── Module cards ── */
        .mod-card {
          background:var(--surface); border-radius:var(--r-lg);
          border:1px solid var(--border-subtle); box-shadow:var(--shadow-sm);
          margin-bottom:12px; overflow:hidden;
          transition:box-shadow var(--t) var(--ease);
        }
        .mod-card:hover { box-shadow:var(--shadow); }
        .mod-card-header {
          display:flex; align-items:center; justify-content:space-between;
          padding:18px 20px 12px; cursor:pointer; gap:12px;
        }
        .mod-card-left   { display:flex; align-items:center; gap:14px; min-width:0; flex:1; }
        .mod-card-right  { display:flex; align-items:center; gap:12px; flex-shrink:0; }
        .mod-card-icon {
          width:42px; height:42px; border-radius:var(--r);
          background:var(--primary-100); border:1px solid rgba(11,31,75,.1);
          display:flex; align-items:center; justify-content:center; flex-shrink:0;
        }
        .mod-card-name { font-size:.9rem; font-weight:700; color:var(--text-1); }
        .mod-code-chip {
          font-size:.65rem; font-weight:700; letter-spacing:.04em;
          background:var(--primary-100); color:var(--primary);
          padding:2px 7px; border-radius:var(--r-xs);
        }
        .mod-meta-item {
          display:inline-flex; align-items:center; gap:4px;
          font-size:.72rem; color:var(--text-3); font-weight:500;
        }
        .mod-quick-stats { display:flex; gap:12px; }
        .mod-qs { text-align:center; }
        .mod-qs-val   { display:block; font-size:1.1rem; font-weight:800; letter-spacing:-.02em; line-height:1.1; }
        .mod-qs-label { display:block; font-size:.6rem; color:var(--text-3); font-weight:600; letter-spacing:.05em; text-transform:uppercase; }
        .mod-taux-badge {
          font-size:.9rem; font-weight:800; letter-spacing:-.01em;
          padding:6px 12px; border-radius:var(--r-sm); min-width:56px; text-align:center;
        }
        .mod-expand-btn {
          display:flex; align-items:center; justify-content:center;
          width:28px; height:28px; border-radius:var(--r-sm); border:1px solid var(--border);
          background:transparent; color:var(--text-3); cursor:pointer;
          transition:all var(--t) var(--ease);
        }
        .mod-expand-btn:hover { background:var(--surface-2); color:var(--text-1); }

        .mod-panel { border-top:1px solid var(--border); }
        .mod-tabs {
          display:flex; align-items:center; gap:4px;
          padding:12px 20px 0; border-bottom:1px solid var(--border);
        }
        .mod-tab {
          display:inline-flex; align-items:center; gap:5px;
          padding:8px 14px; border:none; border-radius:var(--r-sm) var(--r-sm) 0 0;
          background:transparent; color:var(--text-3); cursor:pointer;
          font-size:.78rem; font-weight:600; font-family:var(--font);
          border-bottom:2px solid transparent; margin-bottom:-1px;
          transition:all var(--t) var(--ease);
        }
        .mod-tab:hover { color:var(--text-1); background:var(--surface-2); }
        .mod-tab.active { color:var(--primary); border-bottom-color:var(--primary); background:transparent; }
        .mod-risk-chip {
          display:inline-flex; align-items:center; gap:4px;
          margin-left:auto; font-size:.68rem; font-weight:700;
          color:var(--danger-text); background:var(--danger-bg);
          border:1px solid rgba(225,29,72,.15); padding:3px 8px; border-radius:var(--r-full);
        }

        /* Students tab */
        .mod-students { padding:16px 20px; max-height:320px; overflow-y:auto; }
        .mod-students-grid { display:flex; flex-direction:column; gap:6px; }
        .student-item {
          display:flex; align-items:center; gap:10px;
          padding:10px 12px; border-radius:var(--r-sm);
          border:1px solid transparent;
          transition:background var(--t) var(--ease);
        }
        .student-item:hover { background:var(--surface-2); }
        .student-item-risk { background:rgba(225,29,72,.02); border-color:rgba(225,29,72,.1); }
        .student-item-avatar {
          width:32px; height:32px; border-radius:8px;
          font-size:.7rem; font-weight:700;
          display:flex; align-items:center; justify-content:center; flex-shrink:0;
        }
        .student-item-name { font-size:.82rem; font-weight:600; color:var(--text-1); margin-bottom:1px; }
        .student-item-cne  { font-size:.68rem; color:var(--text-3); }

        /* Stats tab */
        .mod-stats-panel { padding:20px; }
        .mod-stats-row   { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:20px; }
        @media (max-width:640px) { .mod-stats-row { grid-template-columns:repeat(2,1fr); } }
        .mod-stat-mini {
          border-radius:var(--r); border:1px solid;
          padding:12px 14px; display:flex; align-items:center; gap:10px;
        }
        .mod-stat-mini-val   { font-size:1.3rem; font-weight:800; letter-spacing:-.02em; line-height:1; margin-bottom:1px; }
        .mod-stat-mini-label { font-size:.65rem; color:var(--text-3); font-weight:600; text-transform:uppercase; letter-spacing:.05em; }
        .mod-stats-cols  { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
        @media (max-width:640px) { .mod-stats-cols { grid-template-columns:1fr; } }
        .mod-stats-subtitle {
          display:flex; align-items:center; gap:5px;
          font-size:.72rem; font-weight:700; text-transform:uppercase; letter-spacing:.06em;
          margin-bottom:10px;
        }
        .mod-rank-row {
          display:grid; grid-template-columns:1fr 120px; align-items:center; gap:8px;
          margin-bottom:7px;
        }
        .mod-rank-name { font-size:.78rem; font-weight:500; color:var(--text-1); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

        /* Module filter tabs */
        .mod-filter-bar { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
        .mod-filter-btn {
          display:inline-flex; align-items:center; gap:5px;
          font-size:.75rem; font-weight:600; font-family:var(--font);
          padding:6px 12px; border-radius:var(--r-full);
          border:1.5px solid var(--border); background:var(--surface);
          color:var(--text-2); cursor:pointer;
          transition:all var(--t) var(--ease);
        }
        .mod-filter-btn:hover { border-color:var(--primary-400); color:var(--primary); }
        .mod-filter-btn.active {
          border-color:var(--primary); background:var(--primary-100);
          color:var(--primary); box-shadow:0 2px 8px rgba(11,31,75,.1);
        }

        /* Sessions table */
        .db-table { width:100%; border-collapse:collapse; }
        .db-table th { text-align:left; font-size:.67rem; font-weight:700; color:var(--text-3); letter-spacing:.09em; text-transform:uppercase; padding:0 14px 12px; border-bottom:1px solid var(--border); }
        .db-table td { padding:13px 14px; font-size:.875rem; border-bottom:1px solid #f8fafc; vertical-align:middle; }
        .db-table tr:last-child td { border-bottom:none; }
        .db-table tbody tr { transition:background var(--t-fast) var(--ease); }
        .db-table tbody tr:hover td { background:var(--surface-2); }
        .db-table tbody tr.row-open td { background:rgba(5,150,105,.03); }
        .cell-module { font-weight:700; color:var(--text-1); font-size:.875rem; margin-bottom:2px; }
        .cell-meta   { font-size:.72rem; color:var(--text-3); }
        .filiere-chip {
          display:inline-block; font-size:.68rem; font-weight:700;
          background:#F5F3FF; color:#5B21B6; padding:2px 8px; border-radius:var(--r-xs);
        }
        .badge-open-dot { width:6px; height:6px; border-radius:50%; background:var(--success); animation:pulse-dot 1.5s ease infinite; display:inline-block; }

        /* Mobile */
        .mobile-session {
          background:var(--surface); border-radius:var(--r-lg); border:1px solid var(--border-subtle);
          padding:16px; margin-bottom:10px;
        }
        .mobile-session.is-open { border-color:rgba(5,150,105,.2); background:rgba(5,150,105,.015); }
        .mobile-actions { display:flex; gap:8px; margin-top:12px; flex-wrap:wrap; }
        .desktop-table { display:table; width:100%; }
        .mobile-list   { display:none; }
        @media (max-width:768px) {
          .desktop-table { display:none; }
          .mobile-list   { display:block; }
          .db-hero { border-radius:var(--r-lg); padding:20px 20px 44px; }
          .mod-card-right { display:none; }
        }

        @keyframes fade-up { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse-dot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(.72)} }
      `}</style>

      <div className="db-root">
        {/* ── Hero ── */}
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
            <div className="db-hero-badge">
              <span className="db-hero-badge-val">{globalTaux}%</span>
              <span className="db-hero-badge-label">Taux global</span>
            </div>
          </div>
        </div>

        <div style={{ height: 10 }} />

        {/* ── Stats ── */}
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

        {/* Alerts */}
        {isError && <div className="db-alert db-alert-danger">Impossible de charger les séances.</div>}
        {openSessions.length > 0 && (
          <div className="db-alert db-alert-info">
            <Radio size={15} />
            <strong>{openSessions.length} séance{openSessions.length > 1 ? 's' : ''} en cours</strong>
            &nbsp;— Suivez les présences en temps réel.
          </div>
        )}

        {/* ── Charts ── */}
        <div className="db-charts">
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

          <div className="db-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <p className="db-card-title">
              <span className="db-card-title-icon" style={{ background: 'var(--success-bg)' }}>
                <Users size={13} color="var(--success)" />
              </span>
              Répartition présences
            </p>
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={46} outerRadius={70} dataKey="value" paddingAngle={3}>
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

        <div className="db-card" style={{ marginBottom: 20 }}>
          <p className="db-card-title">
            <span className="db-card-title-icon" style={{ background: 'var(--warning-bg)' }}>
              <TrendingUp size={13} color="var(--warning)" />
            </span>
            Tendance mensuelle du taux de présence
          </p>
          <ResponsiveContainer width="100%" height={170}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f4" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-3)' }} />
              <YAxis domain={[70,100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-3)' }} />
              <ReTooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="taux" stroke="var(--primary)" strokeWidth={2.5}
                dot={{ r: 5, fill: '#C8960C', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 7, fill: '#C8960C' }} name="Taux (%)" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* ── Mes Modules ── */}
        <div style={{ marginBottom: 20 }}>
          <div className="section-header">
            <p className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={17} color="var(--primary)" /> Mes Modules
            </p>
            <span className="section-count">{MOCK_MODULES.length} modules</span>
          </div>

          {MOCK_MODULES.map(mod => (
            <ModuleCard key={mod.id} moduleId={mod.id} stats={MOCK_MODULE_STATS[mod.id]} />
          ))}
        </div>

        {/* ── Sessions ── */}
        <div className="db-card">
          <div className="section-header" style={{ marginBottom: 16 }}>
            <p className="section-title">Gestion des séances</p>
            <div className="mod-filter-bar">
              <button
                className={`mod-filter-btn ${activeModule === null ? 'active' : ''}`}
                onClick={() => setActiveModule(null)}
              >
                Toutes ({allSessions.length})
              </button>
              {MOCK_MODULES.map(m => (
                <button
                  key={m.id}
                  className={`mod-filter-btn ${activeModule === m.id ? 'active' : ''}`}
                  onClick={() => setActiveModule(activeModule === m.id ? null : m.id)}
                >
                  {m.code} ({allSessions.filter(s => s.module.id === m.id).length})
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 0', gap: 12, color: 'var(--text-3)' }}>
              <div className="spinner" /><span style={{ fontSize: '.82rem' }}>Chargement…</span>
            </div>
          ) : displaySessions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><BookOpen size={24} color="var(--text-3)" /></div>
              <p className="empty-state-title">Aucune séance</p>
              <p className="empty-state-sub">Sélectionnez un autre filtre.</p>
            </div>
          ) : (
            <>
              <table className="db-table desktop-table">
                <thead>
                  <tr>
                    <th>Module</th><th>Filière</th><th>Salle</th><th>Date</th><th>Statut</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displaySessions.map(session => {
                    const s = STATUS[session.statut]
                    return (
                      <tr key={session.id} className={session.statut === 'OPEN' ? 'row-open' : ''}>
                        <td><p className="cell-module">{session.module.nom}</p></td>
                        <td><span className="filiere-chip">{session.module.filiere?.code || '—'}</span></td>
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

              <div className="mobile-list">
                {displaySessions.map(session => {
                  const s = STATUS[session.statut]
                  return (
                    <div key={session.id} className={`mobile-session${session.statut === 'OPEN' ? ' is-open' : ''}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <p className="cell-module">{session.module.nom}</p>
                          <p className="cell-meta">{session.module.filiere?.code} · {session.salle?.nom || 'N/A'}</p>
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
            <CheckCircle2 size={14} color="#6ee7b7" /> {toast}
          </div>
        )}
      </div>
    </>
  )
}
