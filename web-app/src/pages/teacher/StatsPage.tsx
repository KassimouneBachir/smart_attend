import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { attendancesApi } from '@/api/attendances'

export default function StatsPage() {
  const { id } = useParams<{ id: string }>()

  const { data, isLoading } = useQuery({
    queryKey: ['module-stats', id],
    queryFn: () => attendancesApi.moduleStats(id!),
    enabled: !!id,
  })

  const threshold = 67 // % below which student is at risk

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        .stats-root {
          font-family: 'DM Sans', sans-serif;
          color: #1a1f36;
        }

        /* ── Header ── */
        .stats-header { margin-bottom: 28px; }
        .stats-title {
          font-family: 'Syne', sans-serif;
          font-size: 1.6rem; font-weight: 800;
          color: #0c1e45; margin: 0 0 6px;
        }
        .stats-meta {
          display: flex; align-items: center; gap: 10px;
          font-size: 0.82rem; color: #9ca3af;
        }
        .stats-meta-sep {
          width: 4px; height: 4px; border-radius: 50%;
          background: #d1d5db;
        }
        .stats-meta-chip {
          display: inline-flex; align-items: center; gap: 4px;
          background: #f3f4f6; padding: 3px 10px; border-radius: 20px;
          font-weight: 500;
        }

        /* ── Summary Cards ── */
        .summary-grid {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: 14px; margin-bottom: 28px;
        }
        @media (max-width: 600px) { .summary-grid { grid-template-columns: 1fr 1fr; } }

        .summary-card {
          border-radius: 14px; padding: 18px 20px;
          border: 1px solid transparent;
        }
        .summary-card-blue { background: linear-gradient(135deg,#eff6ff,#dbeafe); border-color: rgba(59,130,246,0.15); }
        .summary-card-green { background: linear-gradient(135deg,#f0fdf4,#dcfce7); border-color: rgba(16,185,129,0.15); }
        .summary-card-red  { background: linear-gradient(135deg,#fff1f2,#ffe4e6); border-color: rgba(244,63,94,0.12); }
        .summary-num {
          font-family: 'Syne', sans-serif;
          font-size: 1.9rem; font-weight: 800; line-height: 1; margin-bottom: 4px;
        }
        .summary-label { font-size: 0.75rem; font-weight: 500; }
        .c-blue   { color: #2563eb; }
        .c-green  { color: #10b981; }
        .c-red    { color: #f43f5e; }

        /* ── Table Card ── */
        .table-card {
          background: #fff; border-radius: 16px;
          border: 1px solid rgba(0,0,0,0.05);
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
          overflow: hidden;
        }
        .table-card-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid #f0f0f4;
        }
        .table-card-title {
          font-family: 'Syne', sans-serif;
          font-size: 0.95rem; font-weight: 700; color: #0c1e45; margin: 0;
        }
        .risk-warning {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.75rem; color: #9f1239; background: #fff1f2;
          border: 1px solid #fecdd3; padding: 4px 10px; border-radius: 8px;
        }

        /* Table */
        .st-table { width: 100%; border-collapse: collapse; }
        .st-table th {
          text-align: left; font-size: 0.72rem; font-weight: 600;
          color: #9ca3af; letter-spacing: 0.06em; text-transform: uppercase;
          padding: 12px 24px; background: #fafbff;
          border-bottom: 1px solid #f0f0f4;
        }
        .st-table th:not(:first-child) { text-align: right; }
        .st-table td {
          padding: 14px 24px; border-bottom: 1px solid #f6f7fb;
          vertical-align: middle;
        }
        .st-table tr:last-child td { border-bottom: none; }
        .st-table tr { transition: background 0.15s; }
        .st-table tr:hover td { background: #fafbff; }
        .st-table tr.row-risk td { background: rgba(244,63,94,0.02); }
        .st-table tr.row-risk:hover td { background: rgba(244,63,94,0.04); }

        /* Student cell */
        .student-info { display: flex; align-items: center; gap: 12px; }
        .student-avatar {
          width: 36px; height: 36px; border-radius: 10px;
          background: linear-gradient(135deg, #e0e7ff, #dbeafe);
          color: #3b82f6; font-family: 'Syne', sans-serif;
          font-weight: 700; font-size: 0.8rem;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .student-name { font-weight: 600; font-size: 0.875rem; color: #1a1f36; margin: 0 0 1px; }
        .student-id   { font-size: 0.72rem; color: #9ca3af; margin: 0; }

        /* Count cell */
        .count-cell { text-align: right; }
        .count-val  { font-size: 0.875rem; color: #1a1f36; font-weight: 500; }
        .count-total { color: #9ca3af; }

        /* Taux cell */
        .taux-cell { text-align: right; }
        .taux-wrap { display: flex; align-items: center; justify-content: flex-end; gap: 10px; }
        .taux-bar-track {
          width: 60px; height: 5px; background: #f0f0f4; border-radius: 99px; overflow: hidden;
        }
        .taux-bar-fill { height: 100%; border-radius: 99px; transition: width 0.5s; }
        .taux-badge {
          font-size: 0.72rem; font-weight: 700;
          padding: 3px 9px; border-radius: 20px;
          min-width: 44px; text-align: center;
        }
        .taux-ok   { background: #d1fae5; color: #065f46; }
        .taux-risk { background: #ffe4e6; color: #9f1239; }

        /* Loading */
        .loading-wrap {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; padding: 80px 20px; gap: 14px;
          color: #9ca3af; font-size: 0.85rem;
        }
        .spinner {
          width: 30px; height: 30px;
          border: 3px solid #e5e7eb;
          border-top-color: #0c1e45;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Mobile responsive */
        @media (max-width: 640px) {
          .st-table th:nth-child(2),
          .st-table td:nth-child(2) { display: none; }
          .taux-bar-track { display: none; }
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
            {/* Header */}
            <div className="stats-header">
              <h2 className="stats-title">{data?.moduleNom ?? 'Module'}</h2>
              <div className="stats-meta">
                <span className="stats-meta-chip">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                  {data?.totalSeances ?? 0} séances
                </span>
                <span className="stats-meta-sep" />
                <span className="stats-meta-chip">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  {data?.totalEtudiants ?? 0} étudiants
                </span>
              </div>
            </div>

            {/* Summary */}
            {data && (
              <div className="summary-grid">
                <div className="summary-card summary-card-blue">
                  <p className="summary-num c-blue">{data.totalSeances}</p>
                  <p className="summary-label c-blue">Séances au total</p>
                </div>
                <div className="summary-card summary-card-green">
                  <p className="summary-num c-green">
                    {data.presences.filter((p) => p.taux >= threshold).length}
                  </p>
                  <p className="summary-label c-green">Assidus ≥ {threshold}%</p>
                </div>
                <div className="summary-card summary-card-red">
                  <p className="summary-num c-red">
                    {data.presences.filter((p) => p.taux < threshold).length}
                  </p>
                  <p className="summary-label c-red">À risque &lt; {threshold}%</p>
                </div>
              </div>
            )}

            {/* Table */}
            <div className="table-card">
              <div className="table-card-header">
                <h3 className="table-card-title">Suivi individuel des présences</h3>
                {data && data.presences.some((p) => p.taux < threshold) && (
                  <div className="risk-warning">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    {data.presences.filter((p) => p.taux < threshold).length} étudiant(s) à risque
                  </div>
                )}
              </div>

              <table className="st-table">
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Présences</th>
                    <th>Taux</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.presences.map((p) => {
                    const isRisk = p.taux < threshold
                    const initials = `${p.prenom?.[0] ?? ''}${p.nom?.[0] ?? ''}`.toUpperCase()
                    return (
                      <tr key={p.etudiantId} className={isRisk ? 'row-risk' : ''}>
                        <td>
                          <div className="student-info">
                            <div className="student-avatar" style={
                              isRisk
                                ? { background: 'linear-gradient(135deg, #ffe4e6, #fecdd3)', color: '#f43f5e' }
                                : {}
                            }>
                              {initials}
                            </div>
                            <div>
                              <p className="student-name">{p.prenom} {p.nom}</p>
                            </div>
                          </div>
                        </td>
                        <td className="count-cell">
                          <span className="count-val">
                            {p.count} <span className="count-total">/ {data.totalSeances}</span>
                          </span>
                        </td>
                        <td className="taux-cell">
                          <div className="taux-wrap">
                            <div className="taux-bar-track">
                              <div
                                className="taux-bar-fill"
                                style={{
                                  width: `${p.taux}%`,
                                  background: isRisk
                                    ? 'linear-gradient(90deg, #f43f5e, #fb7185)'
                                    : 'linear-gradient(90deg, #10b981, #34d399)',
                                }}
                              />
                            </div>
                            <span className={`taux-badge ${isRisk ? 'taux-risk' : 'taux-ok'}`}>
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