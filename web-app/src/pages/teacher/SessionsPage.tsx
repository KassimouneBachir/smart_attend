import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Calendar, Play, Eye, BarChart3, BookOpen, CheckCircle2, Radio } from 'lucide-react'
import type { CourseSession } from '@/types'
import { MOCK_SESSIONS, MOCK_MODULES } from '@/data/mock'

const STATUS: Record<string, { label: string; cls: string }> = {
  PLANNED: { label: 'Planifiée', cls: 'badge-info'    },
  OPEN:    { label: 'En cours',  cls: 'badge-success' },
  CLOSED:  { label: 'Terminée', cls: 'badge-neutral'  },
}

function SessionAction({ session, onOpen, onClose }: {
  session: CourseSession; onOpen: (id: string) => void; onClose: (id: string) => void
}) {
  if (session.statut === 'PLANNED') return (
    <button className="btn btn-primary" onClick={() => onOpen(session.id)}><Play size={13} /> Ouvrir</button>
  )
  if (session.statut === 'OPEN') return (
    <>
      <Link to={`/seances/${session.id}/live`} className="btn btn-success"><Eye size={13} /> En direct</Link>
      <button className="btn btn-danger" onClick={() => onClose(session.id)}>Clôturer</button>
    </>
  )
  return (
    <Link to={`/modules/${session.module.id}/stats`} className="btn btn-ghost">
      <BarChart3 size={13} /> Résultats
    </Link>
  )
}

export default function SessionsPage() {
  const queryClient              = useQueryClient()
  const [activeModule, setActive] = useState<string | null>(null)
  const [toast, setToast]         = useState('')

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const { data: sessionsPage, isLoading } = useQuery({
    queryKey: ['sessions', 'mock'],
    queryFn: () => Promise.resolve({ content: MOCK_SESSIONS, totalElements: MOCK_SESSIONS.length, totalPages: 1, size: 50, number: 0 }),
    staleTime: Infinity,
  })

  const openMutation = useMutation({
    mutationFn: (_id: string) => Promise.resolve({} as CourseSession),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['sessions'] }); showToast('Séance ouverte') },
  })
  const closeMutation = useMutation({
    mutationFn: (_id: string) => Promise.resolve({} as CourseSession),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['sessions'] }); showToast('Séance clôturée') },
  })

  const allSessions     = sessionsPage?.content ?? [] as CourseSession[]
  const displaySessions = activeModule ? allSessions.filter(s => s.module.id === activeModule) : allSessions
  const openCount       = allSessions.filter(s => s.statut === 'OPEN').length

  return (
    <>
      <style>{`
        .ses-filter-bar { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
        .ses-filter-btn {
          display:inline-flex; align-items:center; gap:5px;
          font-size:.75rem; font-weight:600; font-family:var(--font);
          padding:6px 12px; border-radius:var(--r-full);
          border:1.5px solid var(--border); background:var(--surface);
          color:var(--text-2); cursor:pointer; transition:all var(--t) var(--ease);
        }
        .ses-filter-btn:hover  { border-color:var(--primary-400); color:var(--primary); }
        .ses-filter-btn.active { border-color:var(--primary); background:var(--primary-100); color:var(--primary); box-shadow:0 2px 8px rgba(11,31,75,.1); }

        .ses-table { width:100%; border-collapse:collapse; }
        .ses-table th { text-align:left; font-size:.67rem; font-weight:700; color:var(--text-3); letter-spacing:.09em; text-transform:uppercase; padding:0 16px 12px; border-bottom:1px solid var(--border); position:sticky; top:0; background:var(--surface); z-index:1; }
        .ses-table td { padding:13px 16px; font-size:.875rem; border-bottom:1px solid #f8fafc; vertical-align:middle; }
        .ses-table tr:last-child td { border-bottom:none; }
        .ses-table tbody tr { transition:background var(--t-fast) var(--ease); }
        .ses-table tbody tr:hover td { background:var(--surface-2); }
        .ses-table tbody tr.row-open td { background:rgba(5,150,105,.03); }
        .cell-module { font-weight:700; color:var(--text-1); font-size:.875rem; margin-bottom:2px; }
        .cell-meta   { font-size:.72rem; color:var(--text-3); }
        .filiere-chip { display:inline-block; font-size:.68rem; font-weight:700; background:#F5F3FF; color:#5B21B6; padding:2px 8px; border-radius:var(--r-xs); }
        .badge-open-dot { width:6px; height:6px; border-radius:50%; background:var(--success); animation:pulse-dot 1.5s ease infinite; display:inline-block; }

        .ses-mobile { background:var(--surface); border-radius:var(--r-lg); border:1px solid var(--border-subtle); padding:16px; margin-bottom:10px; }
        .ses-mobile.is-open { border-color:rgba(5,150,105,.2); background:rgba(5,150,105,.015); }
        .ses-mobile-actions { display:flex; gap:8px; margin-top:12px; flex-wrap:wrap; }

        .ses-table-wrap { overflow-y:auto; max-height:540px; }
        .desktop-table { display:table; width:100%; }
        .mobile-list   { display:none; }
        @media (max-width:768px) { .desktop-table { display:none; } .mobile-list { display:block; } }

        .ses-alert-info { display:flex; align-items:center; gap:10px; border-radius:var(--r); padding:12px 16px; margin-bottom:16px; font-size:.82rem; font-weight:500; background:var(--info-bg); border:1px solid rgba(37,99,235,.18); border-left:3px solid var(--info); color:var(--info-text); }

        @keyframes pulse-dot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(.72)} }
      `}</style>

      <div className="admin-page">
        <div className="admin-hero">
          <div className="admin-hero-inner">
            <div className="admin-hero-icon"><Calendar size={26} /></div>
            <div>
              <h1 className="admin-hero-title">Mes Séances</h1>
              <p className="admin-hero-sub">
                {allSessions.length} séances · {openCount > 0 ? `${openCount} en cours` : 'aucune en cours'}
              </p>
            </div>
          </div>
        </div>

        <div className="admin-content">
          {openCount > 0 && (
            <div className="ses-alert-info">
              <Radio size={15} />
              <strong>{openCount} séance{openCount > 1 ? 's' : ''} en cours</strong>
              &nbsp;— Suivez les présences en temps réel.
            </div>
          )}

          <div className="admin-card">
            {/* Barre filtre sticky */}
            <div className="admin-action-bar" style={{ flexWrap: 'wrap', gap: 8 }}>
              <div className="ses-filter-bar">
                <button
                  className={`ses-filter-btn ${activeModule === null ? 'active' : ''}`}
                  onClick={() => setActive(null)}
                >
                  Toutes ({allSessions.length})
                </button>
                {MOCK_MODULES.map(m => (
                  <button
                    key={m.id}
                    className={`ses-filter-btn ${activeModule === m.id ? 'active' : ''}`}
                    onClick={() => setActive(activeModule === m.id ? null : m.id)}
                  >
                    {m.code} ({allSessions.filter(s => s.module.id === m.id).length})
                  </button>
                ))}
              </div>
            </div>

            {isLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '56px 0', gap: 12, color: 'var(--text-3)' }}>
                <div className="spinner" /><span style={{ fontSize: '.82rem' }}>Chargement…</span>
              </div>
            ) : displaySessions.length === 0 ? (
              <div className="empty-state" style={{ padding: '48px 20px' }}>
                <div className="empty-state-icon"><BookOpen size={24} color="var(--text-3)" /></div>
                <p className="empty-state-title">Aucune séance</p>
                <p className="empty-state-sub">Sélectionnez un autre filtre.</p>
              </div>
            ) : (
              <div className="ses-table-wrap">
                {/* Desktop */}
                <table className="ses-table desktop-table">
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
                          <td className="cell-meta">{session.salle?.nom || '—'}</td>
                          <td className="cell-meta">{format(new Date(session.dateDebut), 'dd/MM · HH:mm', { locale: fr })}</td>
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
                <div className="mobile-list" style={{ padding: '8px 16px' }}>
                  {displaySessions.map(session => {
                    const s = STATUS[session.statut]
                    return (
                      <div key={session.id} className={`ses-mobile${session.statut === 'OPEN' ? ' is-open' : ''}`}>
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
                        <div className="ses-mobile-actions">
                          <SessionAction session={session} onOpen={openMutation.mutate} onClose={closeMutation.mutate} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <div className="toast"><CheckCircle2 size={14} color="#6ee7b7" /> {toast}</div>
      )}
    </>
  )
}
