import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { attendancesApi } from '@/api/attendances'
import { Calendar, Users, AlertTriangle } from 'lucide-react'

const THRESHOLD = 67

export default function StatsPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading } = useQuery({
    queryKey: ['module-stats', id],
    queryFn:  () => attendancesApi.moduleStats(id!),
    enabled:  !!id,
  })

  const atRisk   = data?.presences.filter(p => p.taux < THRESHOLD).length ?? 0
  const assidus  = data?.presences.filter(p => p.taux >= THRESHOLD).length ?? 0

  return (
    <>
      <style>{`
        .stats-root { animation: fade-up 0.35s ease both; }

        .stats-hero {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-700) 100%);
          border-radius: var(--r-xl);
          padding: 28px 28px 44px;
          margin-bottom: -20px;
          position: relative;
          overflow: hidden;
        }
        .stats-hero::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 70% 70% at 85% 15%, rgba(200,150,12,0.13) 0%, transparent 65%);
          pointer-events: none;
        }
        .stats-hero-title {
          font-size: 1.5rem; font-weight: 800;
          color: #fff; letter-spacing: -0.02em; margin-bottom: 10px;
        }
        .stats-hero-meta {
          display: flex; flex-wrap: wrap; gap: 10px;
        }
        .stats-hero-chip {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.15);
          color: rgba(255,255,255,0.8);
          font-size: 0.78rem; font-weight: 500;
          padding: 5px 12px; border-radius: var(--r-full);
          backdrop-filter: blur(4px);
        }

        /* Summary cards */
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          position: relative; z-index: 2;
          margin-bottom: 20px;
        }
        @media (max-width: 560px) { .summary-grid { grid-template-columns: 1fr 1fr; } }

        .summary-card {
          background: var(--surface);
          border-radius: var(--r-lg);
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow);
          padding: 20px;
          display: flex; align-items: center; gap: 14px;
          transition: transform var(--t) var(--ease);
        }
        .summary-card:hover { transform: translateY(-2px); }
        .summary-card-icon {
          width: 44px; height: 44px;
          border-radius: var(--r);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .summary-num {
          font-size: 1.8rem; font-weight: 800;
          letter-spacing: -0.02em; line-height: 1; margin-bottom: 2px;
        }
        .summary-label { font-size: 0.72rem; font-weight: 600; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.05em; }

        /* Table card */
        .table-card {
          background: var(--surface);
          border-radius: var(--r-lg);
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-sm);
          overflow: hidden;
        }
        .table-card-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 24px 16px;
          border-bottom: 1px solid #f1f5f9;
        }
        .risk-chip {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.72rem; font-weight: 600;
          color: var(--danger-text);
          background: var(--danger-bg);
          border: 1px solid rgba(225,29,72,0.15);
          padding: 4px 10px; border-radius: var(--r-full);
        }

        /* Student row */
        .student-row { display: flex; align-items: center; gap: 12px; }
        .student-avatar {
          width: 36px; height: 36px;
          border-radius: var(--r-sm);
          font-size: 0.72rem; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .student-avatar-ok   { background: linear-gradient(135deg, var(--info-bg), #c7d2fe); color: var(--info); }
        .student-avatar-risk { background: linear-gradient(135deg, var(--danger-bg), #fecdd3); color: var(--danger); }
        .student-name { font-weight: 600; font-size: 0.875rem; color: var(--text-1); }

        .count-cell { text-align: right; font-size: 0.875rem; }
        .count-total { color: var(--text-3); }

        .taux-cell { text-align: right; }
        .taux-wrap { display: flex; align-items: center; justify-content: flex-end; gap: 10px; }
        .taux-bar {
          width: 64px; height: 5px;
          background: var(--border); border-radius: var(--r-full);
          overflow: hidden;
        }
        .taux-bar-fill { height: 100%; border-radius: var(--r-full); transition: width 0.6s var(--ease-out); }

        .loading-wrap {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; padding: 80px 20px; gap: 14px;
          color: var(--text-3); font-size: 0.85rem;
        }

        @media (max-width: 640px) {
          .hide-mobile { display: none !important; }
          .taux-bar { display: none; }
        }

        @keyframes fade-up {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="stats-root">
        {isLoading ? (
          <div className="loading-wrap">
            <div className="spinner" />
            Chargement des statistiques…
          </div>
        ) : (
          <>
            {/* Hero */}
            <div className="stats-hero">
              <h2 className="stats-hero-title">{data?.moduleNom ?? 'Module'}</h2>
              <div className="stats-hero-meta">
                <span className="stats-hero-chip">
                  <Calendar size={13} />
                  {data?.totalSeances ?? 0} séances
                </span>
                <span className="stats-hero-chip">
                  <Users size={13} />
                  {data?.totalEtudiants ?? 0} étudiants
                </span>
              </div>
            </div>

            {/* Summary */}
            <div className="summary-grid">
              <div className="summary-card">
                <div className="summary-card-icon" style={{ background: 'var(--info-bg)' }}>
                  <Calendar size={20} color="var(--info)" />
                </div>
                <div>
                  <p className="summary-num" style={{ color: 'var(--info)' }}>{data?.totalSeances ?? 0}</p>
                  <p className="summary-label">Séances</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-card-icon" style={{ background: 'var(--success-bg)' }}>
                  <Users size={20} color="var(--success)" />
                </div>
                <div>
                  <p className="summary-num" style={{ color: 'var(--success)' }}>{assidus}</p>
                  <p className="summary-label">Assidus ≥ {THRESHOLD}%</p>
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-card-icon" style={{ background: 'var(--danger-bg)' }}>
                  <AlertTriangle size={20} color="var(--danger)" />
                </div>
                <div>
                  <p className="summary-num" style={{ color: 'var(--danger)' }}>{atRisk}</p>
                  <p className="summary-label">À risque &lt; {THRESHOLD}%</p>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="table-card">
              <div className="table-card-header">
                <p className="section-title">Suivi individuel des présences</p>
                {atRisk > 0 && (
                  <span className="risk-chip">
                    <AlertTriangle size={12} />
                    {atRisk} étudiant{atRisk > 1 ? 's' : ''} à risque
                  </span>
                )}
              </div>

              <table className="data-table">
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th className="hide-mobile" style={{ textAlign: 'right' }}>Présences</th>
                    <th style={{ textAlign: 'right' }}>Taux</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.presences.map((p) => {
                    const risk    = p.taux < THRESHOLD
                    const initials = `${p.prenom?.[0] ?? ''}${p.nom?.[0] ?? ''}`.toUpperCase()
                    return (
                      <tr key={p.etudiantId} style={risk ? { background: 'rgba(225,29,72,0.015)' } : {}}>
                        <td>
                          <div className="student-row">
                            <div className={`student-avatar ${risk ? 'student-avatar-risk' : 'student-avatar-ok'}`}>
                              {initials}
                            </div>
                            <span className="student-name">{p.prenom} {p.nom}</span>
                          </div>
                        </td>
                        <td className="count-cell hide-mobile">
                          {p.count} <span className="count-total">/ {data?.totalSeances}</span>
                        </td>
                        <td className="taux-cell">
                          <div className="taux-wrap">
                            <div className="taux-bar">
                              <div
                                className="taux-bar-fill"
                                style={{
                                  width: `${p.taux}%`,
                                  background: risk
                                    ? 'linear-gradient(90deg, var(--danger), #fb7185)'
                                    : 'linear-gradient(90deg, var(--success), #34d399)',
                                }}
                              />
                            </div>
                            <span className={`badge ${risk ? 'badge-danger' : 'badge-success'}`}>
                              {p.taux.toFixed(0)}%
                            </span>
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
    </>
  )
}
