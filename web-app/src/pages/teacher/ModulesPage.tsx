import { useState } from 'react'
import {
  BookOpen, Users, BarChart3, GraduationCap, Clock,
  ChevronDown, ChevronUp, TrendingUp, AlertTriangle, CheckCircle2, Calendar, Layers,
} from 'lucide-react'
import { MOCK_MODULES, MOCK_STUDENTS, MOCK_SESSIONS, MOCK_MODULE_STATS, type MockModuleStats } from '@/data/mock'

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

  const taux      = stats.tauxMoyen
  const tauxColor = taux >= 80 ? '#059669' : taux >= 67 ? '#D97706' : '#E11D48'
  const tauxBg    = taux >= 80 ? '#ECFDF5'  : taux >= 67 ? '#FFFBEB'  : '#FFF1F2'

  return (
    <div className="mod-card">
      <div className="mod-card-header" onClick={() => setExpanded(v => !v)}>
        <div className="mod-card-left">
          <div className="mod-card-icon"><BookOpen size={18} color="var(--primary)" /></div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
              <span className="mod-card-name">{mod.nom}</span>
              <span className="mod-code-chip">{mod.code}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="mod-meta-item"><GraduationCap size={11} /> {mod.filiere.nom}</span>
              <span className="mod-meta-item"><Clock size={11} /> {mod.volumeHoraire}h</span>
              <span className="mod-meta-item"><Users size={11} /> {students.length} étudiants</span>
            </div>
          </div>
        </div>

        <div className="mod-card-right">
          <div className="mod-quick-stats">
            <div className="mod-qs"><span className="mod-qs-val" style={{ color: '#059669' }}>{open}</span><span className="mod-qs-label">Live</span></div>
            <div className="mod-qs"><span className="mod-qs-val" style={{ color: '#2563EB' }}>{planned}</span><span className="mod-qs-label">Plan.</span></div>
            <div className="mod-qs"><span className="mod-qs-val" style={{ color: '#64748B' }}>{closed}</span><span className="mod-qs-label">Term.</span></div>
          </div>
          <div className="mod-taux-badge" style={{ background: tauxBg, color: tauxColor }}>{taux}%</div>
          <button className="mod-expand-btn" aria-label="Ouvrir">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      <div style={{ padding: '0 20px 4px' }}>
        <div style={{ height: 4, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ width: `${taux}%`, height: '100%', borderRadius: 99, background: `linear-gradient(90deg,${tauxColor},${tauxColor}88)`, transition: 'width .8s ease' }} />
        </div>
      </div>

      {expanded && (
        <div className="mod-panel">
          <div className="mod-tabs">
            <button className={`mod-tab ${tab === 'students' ? 'active' : ''}`} onClick={() => setTab('students')}>
              <Users size={13} /> Étudiants ({students.length})
            </button>
            <button className={`mod-tab ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>
              <BarChart3 size={13} /> Statistiques
            </button>
            {atRisk > 0 && (
              <span className="mod-risk-chip"><AlertTriangle size={11} /> {atRisk} à risque</span>
            )}
          </div>

          {tab === 'students' && (
            <div className="mod-students">
              <div className="mod-students-grid">
                {students.map(s => {
                  const sp   = stats.presencesParEtudiant.find(p => p.etudiantId === s.id)
                  const t    = sp?.taux ?? 0
                  const ok   = t >= 67
                  const init = `${s.prenom[0]}${s.nom[0]}`.toUpperCase()
                  return (
                    <div key={s.id} className={`student-item ${!ok ? 'student-item-risk' : ''}`}>
                      <div className="student-item-avatar" style={{
                        background: ok ? 'linear-gradient(135deg,#EFF6FF,#DBEAFE)' : 'linear-gradient(135deg,#FFF1F2,#FECDD3)',
                        color: ok ? '#2563EB' : '#E11D48',
                      }}>{init}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="student-item-name">{s.prenom} {s.nom}</p>
                        <p className="student-item-cne">{s.cne}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        <span style={{ fontSize: '.72rem', color: 'var(--text-3)' }}>{sp?.count}/{stats.totalSeances}</span>
                        <span className={`badge ${ok ? 'badge-success' : 'badge-danger'}`}>{t}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {tab === 'stats' && (
            <div className="mod-stats-panel">
              <div className="mod-stats-row">
                <div className="mod-stat-mini" style={{ borderColor: 'rgba(37,99,235,0.15)', background: '#EFF6FF' }}>
                  <Calendar size={16} color="#2563EB" />
                  <div><p className="mod-stat-mini-val" style={{ color: '#2563EB' }}>{sessions.length}</p><p className="mod-stat-mini-label">Séances</p></div>
                </div>
                <div className="mod-stat-mini" style={{ borderColor: 'rgba(5,150,105,0.15)', background: '#ECFDF5' }}>
                  <Users size={16} color="#059669" />
                  <div><p className="mod-stat-mini-val" style={{ color: '#059669' }}>{students.length}</p><p className="mod-stat-mini-label">Étudiants</p></div>
                </div>
                <div className="mod-stat-mini" style={{ borderColor: `rgba(${taux >= 80 ? '5,150,105' : taux >= 67 ? '217,119,6' : '225,29,72'},0.15)`, background: tauxBg }}>
                  <TrendingUp size={16} color={tauxColor} />
                  <div><p className="mod-stat-mini-val" style={{ color: tauxColor }}>{taux}%</p><p className="mod-stat-mini-label">Taux moyen</p></div>
                </div>
                <div className="mod-stat-mini" style={{ borderColor: 'rgba(225,29,72,0.15)', background: '#FFF1F2' }}>
                  <AlertTriangle size={16} color="#E11D48" />
                  <div><p className="mod-stat-mini-val" style={{ color: '#E11D48' }}>{atRisk}</p><p className="mod-stat-mini-label">À risque</p></div>
                </div>
              </div>

              <div className="mod-stats-cols">
                <div>
                  <p className="mod-stats-subtitle" style={{ color: '#059669' }}><CheckCircle2 size={12} /> Meilleurs taux</p>
                  {[...stats.presencesParEtudiant].sort((a, b) => b.taux - a.taux).slice(0, 5).map(p => (
                    <div key={p.etudiantId} className="mod-rank-row">
                      <span className="mod-rank-name">{p.prenom} {p.nom}</span>
                      <TauxBar taux={p.taux} />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="mod-stats-subtitle" style={{ color: '#E11D48' }}><AlertTriangle size={12} /> Taux critiques</p>
                  {[...stats.presencesParEtudiant].sort((a, b) => a.taux - b.taux).slice(0, 5).map(p => (
                    <div key={p.etudiantId} className="mod-rank-row">
                      <span className="mod-rank-name">{p.prenom} {p.nom}</span>
                      <TauxBar taux={p.taux} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function ModulesPage() {
  return (
    <>
      <style>{`
        .mod-card { background:var(--surface); border-radius:var(--r-lg); border:1px solid var(--border-subtle); box-shadow:var(--shadow-sm); margin-bottom:12px; overflow:hidden; transition:box-shadow var(--t) var(--ease); }
        .mod-card:hover { box-shadow:var(--shadow); }
        .mod-card-header { display:flex; align-items:center; justify-content:space-between; padding:18px 20px 12px; cursor:pointer; gap:12px; }
        .mod-card-left  { display:flex; align-items:center; gap:14px; min-width:0; flex:1; }
        .mod-card-right { display:flex; align-items:center; gap:12px; flex-shrink:0; }
        .mod-card-icon  { width:42px; height:42px; border-radius:var(--r); background:var(--primary-100); border:1px solid rgba(11,31,75,.1); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .mod-card-name  { font-size:.9rem; font-weight:700; color:var(--text-1); }
        .mod-code-chip  { font-size:.65rem; font-weight:700; letter-spacing:.04em; background:var(--primary-100); color:var(--primary); padding:2px 7px; border-radius:var(--r-xs); }
        .mod-meta-item  { display:inline-flex; align-items:center; gap:4px; font-size:.72rem; color:var(--text-3); font-weight:500; }
        .mod-quick-stats { display:flex; gap:12px; }
        .mod-qs { text-align:center; }
        .mod-qs-val   { display:block; font-size:1.1rem; font-weight:800; letter-spacing:-.02em; line-height:1.1; }
        .mod-qs-label { display:block; font-size:.6rem; color:var(--text-3); font-weight:600; letter-spacing:.05em; text-transform:uppercase; }
        .mod-taux-badge { font-size:.9rem; font-weight:800; padding:6px 12px; border-radius:var(--r-sm); min-width:56px; text-align:center; }
        .mod-expand-btn { display:flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:var(--r-sm); border:1px solid var(--border); background:transparent; color:var(--text-3); cursor:pointer; transition:all var(--t) var(--ease); }
        .mod-expand-btn:hover { background:var(--surface-2); color:var(--text-1); }

        .mod-panel { border-top:1px solid var(--border); }
        .mod-tabs { display:flex; align-items:center; gap:4px; padding:12px 20px 0; border-bottom:1px solid var(--border); }
        .mod-tab { display:inline-flex; align-items:center; gap:5px; padding:8px 14px; border:none; border-radius:var(--r-sm) var(--r-sm) 0 0; background:transparent; color:var(--text-3); cursor:pointer; font-size:.78rem; font-weight:600; font-family:var(--font); border-bottom:2px solid transparent; margin-bottom:-1px; transition:all var(--t) var(--ease); }
        .mod-tab:hover { color:var(--text-1); background:var(--surface-2); }
        .mod-tab.active { color:var(--primary); border-bottom-color:var(--primary); background:transparent; }
        .mod-risk-chip { display:inline-flex; align-items:center; gap:4px; margin-left:auto; font-size:.68rem; font-weight:700; color:var(--danger-text); background:var(--danger-bg); border:1px solid rgba(225,29,72,.15); padding:3px 8px; border-radius:var(--r-full); }

        .mod-students { padding:16px 20px; max-height:340px; overflow-y:auto; }
        .mod-students-grid { display:flex; flex-direction:column; gap:6px; }
        .student-item { display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:var(--r-sm); border:1px solid transparent; transition:background var(--t) var(--ease); }
        .student-item:hover { background:var(--surface-2); }
        .student-item-risk { background:rgba(225,29,72,.02); border-color:rgba(225,29,72,.1); }
        .student-item-avatar { width:32px; height:32px; border-radius:8px; font-size:.7rem; font-weight:700; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .student-item-name { font-size:.82rem; font-weight:600; color:var(--text-1); margin-bottom:1px; }
        .student-item-cne  { font-size:.68rem; color:var(--text-3); }

        .mod-stats-panel { padding:20px; }
        .mod-stats-row   { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:20px; }
        @media (max-width:640px) { .mod-stats-row { grid-template-columns:repeat(2,1fr); } }
        .mod-stat-mini { border-radius:var(--r); border:1px solid; padding:12px 14px; display:flex; align-items:center; gap:10px; }
        .mod-stat-mini-val   { font-size:1.3rem; font-weight:800; letter-spacing:-.02em; line-height:1; margin-bottom:1px; }
        .mod-stat-mini-label { font-size:.65rem; color:var(--text-3); font-weight:600; text-transform:uppercase; letter-spacing:.05em; }
        .mod-stats-cols { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
        @media (max-width:640px) { .mod-stats-cols { grid-template-columns:1fr; } }
        .mod-stats-subtitle { display:flex; align-items:center; gap:5px; font-size:.72rem; font-weight:700; text-transform:uppercase; letter-spacing:.06em; margin-bottom:10px; }
        .mod-rank-row { display:grid; grid-template-columns:1fr 120px; align-items:center; gap:8px; margin-bottom:7px; }
        .mod-rank-name { font-size:.78rem; font-weight:500; color:var(--text-1); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

        @media (max-width:768px) { .mod-card-right { display:none; } }
      `}</style>

      <div className="admin-page">
        <div className="admin-hero">
          <div className="admin-hero-inner">
            <div className="admin-hero-icon"><Layers size={26} /></div>
            <div>
              <h1 className="admin-hero-title">Mes Modules</h1>
              <p className="admin-hero-sub">{MOCK_MODULES.length} modules · étudiants et statistiques</p>
            </div>
          </div>
        </div>

        <div className="admin-content">
          {MOCK_MODULES.map(mod => (
            <ModuleCard key={mod.id} moduleId={mod.id} stats={MOCK_MODULE_STATS[mod.id]} />
          ))}
        </div>
      </div>
    </>
  )
}
