import { Link } from 'react-router-dom'
import {
  Users, BookOpen, GraduationCap, BarChart3,
  Shield, CheckCircle2, ChevronRight,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/auth.store'
import {
  MOCK_TEACHERS, MOCK_ALL_STUDENTS, MOCK_FILIERES, MOCK_ADMIN_STATS,
} from '@/data/mock'

const DEPT_COLORS: Record<string, string> = {
  'Génie Informatique': '#3b82f6',
  'Réseaux': '#10b981',
  'Systèmes': '#f59e0b',
  'Intelligence Artificielle': '#C8960C',
  'Mathématiques': '#ef4444',
}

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

const QUICK_LINKS = [
  { label: 'Enseignants',  to: '/admin/enseignants', icon: GraduationCap, count: MOCK_ADMIN_STATS.totalEnseignants, color: '#0B1F4B', bg: '#e8edf5', desc: 'Gérer le corps enseignant' },
  { label: 'Modules',      to: '/admin/modules',     icon: BookOpen,      count: MOCK_ADMIN_STATS.totalModules,     color: '#3b82f6', bg: '#dbeafe', desc: 'Gérer les modules pédagogiques' },
  { label: 'Étudiants',   to: '/admin/etudiants',   icon: Users,         count: MOCK_ADMIN_STATS.totalEtudiants,   color: '#10b981', bg: '#d1fae5', desc: 'Gérer les inscriptions' },
]

export default function AdminDashboardPage() {
  const { user } = useAuthStore()

  const { data: stats } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => Promise.resolve(MOCK_ADMIN_STATS),
    staleTime: Infinity,
  })

  const deptData = Object.entries(
    MOCK_TEACHERS.reduce<Record<string, number>>((acc, t) => {
      const dept = t.departement || 'Autre'
      acc[dept] = (acc[dept] || 0) + 1
      return acc
    }, {})
  ).map(([name, value]) => ({ name: name.split(' ').slice(-1)[0], value, color: DEPT_COLORS[name] || '#6b7280' }))

  const filiereStats = MOCK_FILIERES.map(f => ({
    filiere: f.code,
    students: MOCK_ALL_STUDENTS.filter(s => s.filiere?.id === f.id).length,
  }))

  const globalStats = [
    { label: 'Enseignants', value: stats?.totalEnseignants ?? MOCK_ADMIN_STATS.totalEnseignants, icon: GraduationCap, color: '#0B1F4B', bg: '#e8edf5' },
    { label: 'Modules',     value: stats?.totalModules     ?? MOCK_ADMIN_STATS.totalModules,     icon: BookOpen,      color: '#3b82f6', bg: '#dbeafe' },
    { label: 'Étudiants',  value: stats?.totalEtudiants   ?? MOCK_ADMIN_STATS.totalEtudiants,   icon: Users,         color: '#10b981', bg: '#d1fae5' },
    { label: 'Taux Moyen', value: stats ? `${Math.round(stats.tauxPresenceMoyen)}%` : '—',      icon: BarChart3,     color: '#C8960C', bg: '#fdf3d8' },
  ]

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const userFullName = user ? `${user.prenom} ${user.nom}` : 'Administrateur'

  return (
    <>
      <style>{`
        .db-root { color: #1a1f36; }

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
          width: 72px; height: 72px; border-radius: 50%; border: 3px solid rgba(255,255,255,0.25);
          background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center;
          color: #fff; flex-shrink: 0;
        }
        .db-hero-name { font-size: 1.4rem; font-weight: 800; color: #fff; margin: 0 0 2px; letter-spacing: -0.02em; }
        .db-hero-sub  { font-size: 0.85rem; color: rgba(255,255,255,0.6); margin: 0 0 6px; }
        .db-hero-date { font-size: 0.75rem; color: rgba(255,255,255,0.4); display: flex; align-items: center; gap: 6px; }

        .db-content { max-width: 1200px; margin: -28px auto 0; padding: 0 24px 48px; position: relative; z-index: 2; }

        /* Stats */
        .db-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
        @media (max-width: 900px) { .db-stats-grid { grid-template-columns: repeat(2, 1fr); } }
        .db-stat-card {
          background: var(--surface); border-radius: var(--r-lg);
          border: 1px solid var(--border-subtle); box-shadow: var(--shadow);
          padding: 20px; display: flex; align-items: center; justify-content: space-between;
          transition: transform var(--t) var(--ease);
        }
        .db-stat-card:hover { transform: translateY(-2px); }
        .db-stat-label { font-size: 0.72rem; font-weight: 700; color: var(--text-3); letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 4px; }
        .db-stat-value { font-size: 2rem; font-weight: 800; line-height: 1; letter-spacing: -0.03em; }
        .db-stat-icon  { width: 48px; height: 48px; border-radius: var(--r); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

        /* Charts */
        .db-charts-row { display: grid; grid-template-columns: 1fr 1.4fr; gap: 20px; margin-bottom: 24px; }
        @media (max-width: 1024px) { .db-charts-row { grid-template-columns: 1fr; } }
        .db-card {
          background: var(--surface); border-radius: var(--r-lg);
          border: 1px solid var(--border-subtle); box-shadow: var(--shadow-sm); padding: 24px;
        }
        .db-card-title { font-size: 0.9rem; font-weight: 700; color: var(--text-1); margin: 0 0 20px; display: flex; align-items: center; gap: 8px; }

        /* Quick links */
        .db-links-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        @media (max-width: 768px) { .db-links-grid { grid-template-columns: 1fr; } }
        .db-link-card {
          background: var(--surface); border-radius: var(--r-lg);
          border: 1px solid var(--border-subtle); box-shadow: var(--shadow-sm);
          padding: 20px 22px;
          display: flex; align-items: center; gap: 16px;
          text-decoration: none; color: inherit;
          transition: transform var(--t) var(--ease), box-shadow var(--t) var(--ease);
        }
        .db-link-card:hover { transform: translateY(-3px); box-shadow: var(--shadow); }
        .db-link-icon { width: 48px; height: 48px; border-radius: var(--r); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .db-link-count { font-size: 1.6rem; font-weight: 800; line-height: 1; letter-spacing: -0.03em; margin-bottom: 2px; }
        .db-link-label { font-size: 0.78rem; font-weight: 600; color: var(--text-1); margin-bottom: 2px; }
        .db-link-desc  { font-size: 0.72rem; color: var(--text-3); }
        .db-link-arrow { margin-left: auto; color: var(--text-3); flex-shrink: 0; }

        .chart-tooltip { background: #1a1f36; border-radius: 10px; padding: 10px 14px; font-size: 0.8rem; color: #fff; box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
        .chart-tooltip-label { color: rgba(255,255,255,0.55); margin-bottom: 4px; font-size: 0.72rem; }
        .chart-tooltip-value { margin: 2px 0; }
      `}</style>

      <div className="db-root">
        {/* Hero */}
        <div className="db-hero">
          <div className="db-hero-inner">
            <div className="db-avatar"><Shield size={32} /></div>
            <div>
              <h1 className="db-hero-name">Bonjour, {userFullName}</h1>
              <p className="db-hero-sub">Tableau de bord administrateur · FST Marrakech</p>
              <div className="db-hero-date"><CheckCircle2 size={12} /> {today}</div>
            </div>
          </div>
        </div>

        <div className="db-content">
          {/* Stats */}
          <div className="db-stats-grid">
            {globalStats.map((s, i) => {
              const Icon = s.icon
              return (
                <div className="db-stat-card" key={i}>
                  <div>
                    <p className="db-stat-label">{s.label}</p>
                    <p className="db-stat-value" style={{ color: s.color }}>{s.value}</p>
                  </div>
                  <div className="db-stat-icon" style={{ background: s.bg }}>
                    <Icon size={22} color={s.color} />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Charts */}
          <div className="db-charts-row">
            <div className="db-card">
              <p className="db-card-title"><GraduationCap size={16} color="var(--primary)" /> Par département</p>
              {deptData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={deptData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                      {deptData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <ReTooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p style={{ textAlign: 'center', color: 'var(--text-3)', padding: '40px 0' }}>Aucune donnée</p>}
            </div>

            <div className="db-card">
              <p className="db-card-title"><Users size={16} color="var(--primary)" /> Étudiants par filière</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={filiereStats} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="filiere" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-3)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-3)' }} />
                  <ReTooltip content={<CustomTooltip />} />
                  <Bar dataKey="students" fill="#0B1F4B" name="Étudiants" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick links */}
          <p className="db-card-title" style={{ marginBottom: 14 }}>Accès rapide</p>
          <div className="db-links-grid">
            {QUICK_LINKS.map(({ label, to, icon: Icon, count, color, bg, desc }) => (
              <Link key={to} to={to} className="db-link-card">
                <div className="db-link-icon" style={{ background: bg }}>
                  <Icon size={22} color={color} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p className="db-link-count" style={{ color }}>{count}</p>
                  <p className="db-link-label">{label}</p>
                  <p className="db-link-desc">{desc}</p>
                </div>
                <ChevronRight size={18} className="db-link-arrow" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
