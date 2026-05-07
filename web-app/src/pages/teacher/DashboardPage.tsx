import { useMemo } from 'react'
import {
  Users, BarChart3, BookOpen, Calendar,
  Radio, CheckCircle2, TrendingUp, Layers, ChevronRight,
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, ResponsiveContainer,
} from 'recharts'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'
import type { Teacher } from '@/types'
import { MOCK_SESSIONS, MOCK_MODULE_STATS } from '@/data/mock'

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

const QUICK_LINKS = [
  { label: 'Mes Modules', to: '/modules', icon: Layers,   color: '#0B1F4B', bg: 'var(--primary-100)', desc: 'Étudiants, stats par module' },
  { label: 'Mes Séances', to: '/seances', icon: Calendar, color: '#059669', bg: '#ECFDF5',             desc: 'Ouvrir, clôturer, suivre' },
]

export default function DashboardPage() {
  const user = useAuthStore(s => s.user) as Teacher | null

  const { data: sessionsPage } = useQuery({
    queryKey: ['sessions', 'mock'],
    queryFn:  () => Promise.resolve({ content: MOCK_SESSIONS, totalElements: MOCK_SESSIONS.length, totalPages: 1, size: 50, number: 0 }),
    staleTime: Infinity,
  })

  const allSessions     = sessionsPage?.content ?? []
  const openSessions    = allSessions.filter(s => s.statut === 'OPEN')
  const plannedSessions = allSessions.filter(s => s.statut === 'PLANNED')
  const closedSessions  = allSessions.filter(s => s.statut === 'CLOSED')
  const pieData = [{ name: 'Présents', value: 86 }, { name: 'Absents', value: 14 }]

  const globalTaux = useMemo(() => {
    const vals = Object.values(MOCK_MODULE_STATS).map(s => s.tauxMoyen)
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
  }, [])

  const today        = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const userFullName = user ? `${user.prenom} ${user.nom}` : ''
  const initials     = userFullName.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase()

  const statCards = [
    { label: 'Total séances', value: allSessions.length,     icon: BarChart3,    color: '#2563EB', bg: '#EFF6FF' },
    { label: 'En cours',      value: openSessions.length,    icon: Radio,        color: '#059669', bg: '#ECFDF5' },
    { label: 'Planifiées',    value: plannedSessions.length, icon: BookOpen,     color: '#D97706', bg: '#FFFBEB' },
    { label: 'Terminées',     value: closedSessions.length,  icon: CheckCircle2, color: '#7C3AED', bg: '#F5F3FF' },
  ]

  return (
    <>
      <style>{`
        .db-root { animation: fade-up .35s ease both; }

        .db-hero {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-700) 60%, #132d6a 100%);
          border-radius: var(--r-xl); padding: 28px 28px 52px;
          position: relative; overflow: hidden; margin-bottom: -28px;
        }
        .db-hero::before {
          content:''; position:absolute; inset:0;
          background:
            radial-gradient(ellipse 60% 80% at 85% 15%, rgba(200,150,12,.14) 0%, transparent 65%),
            radial-gradient(ellipse 40% 50% at 5% 90%, rgba(59,94,166,.16) 0%, transparent 55%);
          pointer-events:none;
        }
        .db-hero-inner  { display:flex; align-items:center; gap:18px; position:relative; z-index:1; }
        .db-avatar      { width:72px; height:72px; border-radius:20px; border:2px solid rgba(200,150,12,.55); background:rgba(255,255,255,.1); font-size:1.5rem; font-weight:800; color:#fff; display:flex; align-items:center; justify-content:center; box-shadow:0 8px 28px rgba(0,0,0,.22); flex-shrink:0; letter-spacing:-.02em; backdrop-filter:blur(4px); }
        .db-hero-name   { font-size:1.3rem; font-weight:800; color:#fff; letter-spacing:-.02em; margin-bottom:2px; }
        .db-hero-sub    { font-size:.82rem; color:rgba(255,255,255,.6); margin-bottom:8px; }
        .db-hero-date   { display:inline-flex; align-items:center; gap:5px; font-size:.72rem; color:rgba(255,255,255,.38); background:rgba(255,255,255,.07); border:1px solid rgba(255,255,255,.1); padding:4px 10px; border-radius:var(--r-full); }
        .db-hero-badge  { margin-left:auto; flex-shrink:0; display:flex; flex-direction:column; align-items:center; gap:2px; background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.12); border-radius:var(--r-lg); padding:12px 16px; }
        .db-hero-badge-val   { font-size:1.6rem; font-weight:800; color:#fff; letter-spacing:-.03em; line-height:1; }
        .db-hero-badge-label { font-size:.65rem; color:rgba(255,255,255,.45); text-transform:uppercase; letter-spacing:.08em; }

        .db-stats { position:relative; z-index:2; display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:20px; }
        @media (max-width:900px) { .db-stats { grid-template-columns:repeat(2,1fr); } }
        .db-stat { background:var(--surface); border-radius:var(--r-lg); border:1px solid var(--border-subtle); box-shadow:var(--shadow); padding:18px; display:flex; align-items:center; justify-content:space-between; transition:transform var(--t) var(--ease); }
        .db-stat:hover { transform:translateY(-2px); }
        .db-stat-label { font-size:.67rem; font-weight:700; color:var(--text-3); letter-spacing:.07em; text-transform:uppercase; margin-bottom:4px; }
        .db-stat-value { font-size:1.9rem; font-weight:800; letter-spacing:-.03em; line-height:1; }
        .db-stat-icon  { width:44px; height:44px; border-radius:var(--r); display:flex; align-items:center; justify-content:center; flex-shrink:0; }

        .db-charts { display:grid; grid-template-columns:1fr 300px; gap:16px; margin-bottom:16px; }
        @media (max-width:1024px) { .db-charts { grid-template-columns:1fr; } }
        .db-card { background:var(--surface); border-radius:var(--r-lg); border:1px solid var(--border-subtle); box-shadow:var(--shadow-sm); padding:22px; }
        .db-card-title { font-size:.875rem; font-weight:700; color:var(--text-1); letter-spacing:-.01em; margin-bottom:18px; display:flex; align-items:center; gap:8px; }
        .db-card-title-icon { width:26px; height:26px; border-radius:var(--r-sm); display:flex; align-items:center; justify-content:center; }

        .db-alert-info { display:flex; align-items:center; gap:10px; border-radius:var(--r); padding:12px 16px; margin-bottom:16px; font-size:.82rem; font-weight:500; background:var(--info-bg); border:1px solid rgba(37,99,235,.18); border-left:3px solid var(--info); color:var(--info-text); }

        /* Quick links */
        .db-links-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:14px; margin-top:16px; }
        @media (max-width:640px) { .db-links-grid { grid-template-columns:1fr; } }
        .db-link-card { background:var(--surface); border-radius:var(--r-lg); border:1px solid var(--border-subtle); box-shadow:var(--shadow-sm); padding:20px 22px; display:flex; align-items:center; gap:16px; text-decoration:none; color:inherit; transition:transform var(--t) var(--ease), box-shadow var(--t) var(--ease); }
        .db-link-card:hover { transform:translateY(-3px); box-shadow:var(--shadow); }
        .db-link-icon  { width:48px; height:48px; border-radius:var(--r); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .db-link-label { font-size:.9rem; font-weight:700; color:var(--text-1); margin-bottom:2px; }
        .db-link-desc  { font-size:.72rem; color:var(--text-3); }
        .db-link-arrow { margin-left:auto; color:var(--text-3); flex-shrink:0; }

        @keyframes fade-up { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div className="db-root">
        {/* Hero */}
        <div className="db-hero">
          <div className="db-hero-inner">
            <div className="db-avatar">{initials}</div>
            <div>
              <h1 className="db-hero-name">{userFullName}</h1>
              <p className="db-hero-sub">{user?.grade || 'Enseignant'} · {user?.departement || 'FST Marrakech'}</p>
              <span className="db-hero-date"><Calendar size={12} /> {today}</span>
            </div>
            <div className="db-hero-badge">
              <span className="db-hero-badge-val">{globalTaux}%</span>
              <span className="db-hero-badge-label">Taux global</span>
            </div>
          </div>
        </div>

        <div style={{ height: 10 }} />

        {/* Stats */}
        <div className="db-stats">
          {statCards.map(({ label, value, icon: Icon, color, bg }) => (
            <div className="db-stat" key={label}>
              <div>
                <p className="db-stat-label">{label}</p>
                <p className="db-stat-value" style={{ color }}>{value}</p>
              </div>
              <div className="db-stat-icon" style={{ background: bg }}>
                <Icon size={20} color={color} />
              </div>
            </div>
          ))}
        </div>

        {/* Alert séances en cours */}
        {openSessions.length > 0 && (
          <div className="db-alert-info">
            <Radio size={15} />
            <strong>{openSessions.length} séance{openSessions.length > 1 ? 's' : ''} en cours</strong>
            &nbsp;— <Link to="/seances" style={{ color: 'inherit', fontWeight: 700 }}>Suivre les présences →</Link>
          </div>
        )}

        {/* Charts */}
        <div className="db-charts">
          <div className="db-card">
            <p className="db-card-title">
              <span className="db-card-title-icon" style={{ background: 'var(--info-bg)' }}><BarChart3 size={13} color="var(--info)" /></span>
              Évolution hebdomadaire des présences
            </p>
            <ResponsiveContainer width="100%" height={210}>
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
              <span className="db-card-title-icon" style={{ background: 'var(--success-bg)' }}><Users size={13} color="var(--success)" /></span>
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
            <span className="db-card-title-icon" style={{ background: 'var(--warning-bg)' }}><TrendingUp size={13} color="var(--warning)" /></span>
            Tendance mensuelle du taux de présence
          </p>
          <ResponsiveContainer width="100%" height={160}>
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

        {/* Accès rapide */}
        <p className="section-title" style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChart3 size={16} color="var(--primary)" /> Accès rapide
        </p>
        <div className="db-links-grid">
          {QUICK_LINKS.map(({ label, to, icon: Icon, color, bg, desc }) => (
            <Link key={to} to={to} className="db-link-card">
              <div className="db-link-icon" style={{ background: bg }}>
                <Icon size={22} color={color} />
              </div>
              <div style={{ minWidth: 0 }}>
                <p className="db-link-label">{label}</p>
                <p className="db-link-desc">{desc}</p>
              </div>
              <ChevronRight size={18} className="db-link-arrow" />
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
