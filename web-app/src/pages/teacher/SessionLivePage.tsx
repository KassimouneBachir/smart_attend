import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { sessionsApi } from '@/api/sessions'
import { attendancesApi } from '@/api/attendances'
import { subscribeToSession, disconnectWebSocket } from '@/utils/websocket'
import type { Attendance, LiveAttendanceEvent } from '@/types'

export default function SessionLivePage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [liveList, setLiveList] = useState<Attendance[]>([])
  const [newId, setNewId] = useState<string | null>(null)

  const { data: session } = useQuery({
    queryKey: ['session', id],
    queryFn: () => sessionsApi.get(id!),
    enabled: !!id,
  })

  const { data: initialAttendances } = useQuery({
    queryKey: ['attendances', id],
    queryFn: () => attendancesApi.bySession(id!),
    enabled: !!id,
  })

  useEffect(() => {
    if (initialAttendances) setLiveList(initialAttendances)
  }, [initialAttendances])

  useEffect(() => {
    if (!id) return
    const sub = subscribeToSession(id, (event: LiveAttendanceEvent) => {
      if (event.type === 'PRESENCE_ADDED' && event.attendance) {
        setLiveList((prev) => {
          const exists = prev.some((a) => a.id === event.attendance!.id)
          if (exists) return prev
          setNewId(event.attendance!.id)
          setTimeout(() => setNewId(null), 1500)
          return [event.attendance!, ...prev]
        })
      }
      if (event.type === 'SESSION_CLOSED') {
        queryClient.invalidateQueries({ queryKey: ['session', id] })
      }
    })
    return () => { sub?.unsubscribe(); disconnectWebSocket() }
  }, [id, queryClient])

  const presents = liveList.filter((a) => a.statut === 'PRESENT')
  const absents  = liveList.filter((a) => a.statut === 'ABSENT')
  const total    = liveList.length
  const pct      = total > 0 ? Math.round((presents.length / total) * 100) : 0

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        .live-root {
          font-family: 'DM Sans', sans-serif;
          color: #1a1f36;
        }

        /* ── Header ── */
        .live-header {
          margin-bottom: 28px;
        }
        .live-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(16,185,129,0.1);
          border: 1px solid rgba(16,185,129,0.25);
          color: #065f46; font-size: 0.72rem; font-weight: 700;
          letter-spacing: 0.08em; text-transform: uppercase;
          padding: 4px 10px; border-radius: 20px;
          margin-bottom: 10px;
        }
        .live-badge-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #10b981;
          animation: pulse-dot 1.5s ease infinite;
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.4; transform: scale(0.75); }
        }
        .live-title {
          font-family: 'Syne', sans-serif;
          font-size: 1.6rem; font-weight: 800;
          color: #0c1e45; margin: 0 0 4px;
          line-height: 1.2;
        }
        .live-subtitle {
          font-size: 0.875rem; color: #9ca3af; margin: 0;
        }

        /* ── Counter Cards ── */
        .counter-grid {
          display: grid; grid-template-columns: 1fr 1fr 1fr;
          gap: 14px; margin-bottom: 28px;
        }
        @media (max-width: 600px) { .counter-grid { grid-template-columns: 1fr 1fr; } }

        .counter-card {
          border-radius: 16px; padding: 20px;
          text-align: center;
          border: 1px solid transparent;
        }
        .counter-card-present {
          background: linear-gradient(135deg, #f0fdf4, #dcfce7);
          border-color: rgba(16,185,129,0.2);
        }
        .counter-card-absent {
          background: linear-gradient(135deg, #fff1f2, #ffe4e6);
          border-color: rgba(244,63,94,0.15);
        }
        .counter-card-total {
          background: linear-gradient(135deg, #f0f4ff, #e0e7ff);
          border-color: rgba(99,102,241,0.15);
        }
        .counter-num {
          font-family: 'Syne', sans-serif;
          font-size: 2.4rem; font-weight: 800;
          line-height: 1; margin-bottom: 4px;
        }
        .counter-label { font-size: 0.78rem; font-weight: 500; }
        .color-green  { color: #10b981; }
        .color-red    { color: #f43f5e; }
        .color-indigo { color: #6366f1; }

        /* ── Progress Bar ── */
        .progress-wrap {
          background: #fff; border-radius: 14px;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 16px 20px; margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }
        .progress-header {
          display: flex; justify-content: space-between;
          align-items: center; margin-bottom: 10px;
        }
        .progress-label { font-size: 0.8rem; font-weight: 500; color: #6b7280; }
        .progress-pct {
          font-family: 'Syne', sans-serif; font-size: 1rem;
          font-weight: 700; color: #10b981;
        }
        .progress-track {
          height: 8px; background: #f3f4f6; border-radius: 99px; overflow: hidden;
        }
        .progress-fill {
          height: 100%; border-radius: 99px;
          background: linear-gradient(90deg, #10b981, #34d399);
          transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* ── List ── */
        .list-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 14px;
        }
        .list-title {
          font-family: 'Syne', sans-serif;
          font-size: 1rem; font-weight: 700; color: #0c1e45; margin: 0;
        }
        .list-count {
          font-size: 0.78rem; color: #9ca3af; background: #f3f4f6;
          padding: 3px 10px; border-radius: 20px; font-weight: 500;
        }

        .attendance-row {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          border-radius: 12px;
          padding: 14px 16px;
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 8px;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .attendance-row:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 16px rgba(0,0,0,0.06);
        }
        .attendance-row.is-new {
          animation: row-enter 0.4s ease;
          border-color: rgba(16,185,129,0.3);
          background: rgba(16,185,129,0.03);
        }
        @keyframes row-enter {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .att-name { font-weight: 600; color: #1a1f36; margin: 0 0 2px; font-size: 0.9rem; }
        .att-cne  { font-size: 0.75rem; color: #9ca3af; margin: 0; }
        .att-right { display: flex; align-items: center; gap: 10px; }
        .confidence {
          font-size: 0.75rem; color: #c4c9d8; font-weight: 500;
          background: #f6f7fb; padding: 2px 8px; border-radius: 8px;
        }
        .status-badge {
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.04em;
          padding: 4px 10px; border-radius: 20px;
        }
        .status-present { background: #d1fae5; color: #065f46; }
        .status-absent  { background: #ffe4e6; color: #9f1239; }

        /* Empty */
        .empty-live {
          text-align: center; padding: 48px 20px;
          color: #9ca3af; font-size: 0.875rem;
        }
        .empty-live-icon {
          width: 52px; height: 52px; border-radius: 14px;
          background: #f3f4f6; margin: 0 auto 14px;
          display: flex; align-items: center; justify-content: center;
        }
      `}</style>

      <div className="live-root">
        {/* Header */}
        <div className="live-header">
          <div className="live-badge">
            <span className="live-badge-dot" />
            EN DIRECT
          </div>
          <h2 className="live-title">{session?.module.nom ?? '…'}</h2>
          <p className="live-subtitle">{session?.salle?.nom ?? 'Salle non définie'}</p>
        </div>

        {/* Counters */}
        <div className="counter-grid">
          <div className="counter-card counter-card-present">
            <p className="counter-num color-green">{presents.length}</p>
            <p className="counter-label color-green">Présents</p>
          </div>
          <div className="counter-card counter-card-absent">
            <p className="counter-num color-red">{absents.length}</p>
            <p className="counter-label color-red">Absents</p>
          </div>
          <div className="counter-card counter-card-total" style={{ gridColumn: 'span 1' }}>
            <p className="counter-num color-indigo">{total}</p>
            <p className="counter-label color-indigo">Total</p>
          </div>
        </div>

        {/* Progress */}
        {total > 0 && (
          <div className="progress-wrap">
            <div className="progress-header">
              <span className="progress-label">Taux de présence</span>
              <span className="progress-pct">{pct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        {/* List */}
        <div className="list-header">
          <h3 className="list-title">Présences enregistrées</h3>
          <span className="list-count">{liveList.length} entrée{liveList.length > 1 ? 's' : ''}</span>
        </div>

        {liveList.length === 0 ? (
          <div className="empty-live">
            <div className="empty-live-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            En attente des premières présences…
          </div>
        ) : (
          <div>
            {liveList.map((attendance) => (
              <div
                key={attendance.id}
                className={`attendance-row ${attendance.id === newId ? 'is-new' : ''}`}
              >
                <div>
                  <p className="att-name">
                    {attendance.etudiant.prenom} {attendance.etudiant.nom}
                  </p>
                  <p className="att-cne">{attendance.etudiant.cne}</p>
                </div>
                <div className="att-right">
                  {attendance.confianceScore && (
                    <span className="confidence">
                      {(attendance.confianceScore * 100).toFixed(0)}%
                    </span>
                  )}
                  <span className={`status-badge ${attendance.statut === 'PRESENT' ? 'status-present' : 'status-absent'}`}>
                    {attendance.statut}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}