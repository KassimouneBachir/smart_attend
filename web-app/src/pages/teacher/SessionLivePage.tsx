import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { sessionsApi } from '@/api/sessions'
import { attendancesApi } from '@/api/attendances'
import { subscribeToSession, disconnectWebSocket } from '@/utils/websocket'
import type { Attendance, LiveAttendanceEvent } from '@/types'
import { Users, UserCheck, UserX, Wifi } from 'lucide-react'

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
          setTimeout(() => setNewId(null), 1600)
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
        .live-root { animation: fade-up 0.35s ease both; }

        .live-hero {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-700) 100%);
          border-radius: var(--r-xl);
          padding: 28px 28px 44px;
          position: relative;
          overflow: hidden;
          margin-bottom: -20px;
        }
        .live-hero::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 80% 60% at 90% 20%, rgba(200,150,12,0.14) 0%, transparent 65%);
          pointer-events: none;
        }
        .live-badge {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(16,185,129,0.15);
          border: 1px solid rgba(16,185,129,0.3);
          color: #6ee7b7;
          font-size: 0.68rem; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          padding: 5px 12px; border-radius: var(--r-full);
          margin-bottom: 12px;
        }
        .live-title {
          font-size: 1.5rem; font-weight: 800;
          color: #fff; letter-spacing: -0.02em;
          margin-bottom: 4px;
        }
        .live-subtitle { font-size: 0.875rem; color: rgba(255,255,255,0.5); }

        /* ── Counter Cards ── */
        .live-counters {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 14px;
          position: relative; z-index: 2;
          margin-bottom: 20px;
        }
        @media (max-width: 560px) { .live-counters { grid-template-columns: 1fr 1fr; } }

        .counter-card {
          background: var(--surface);
          border-radius: var(--r-lg);
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow);
          padding: 20px;
          text-align: center;
          transition: transform var(--t) var(--ease);
        }
        .counter-card:hover { transform: translateY(-2px); }
        .counter-card-icon {
          width: 40px; height: 40px;
          border-radius: var(--r);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 10px;
        }
        .counter-num {
          font-size: 2.2rem; font-weight: 800;
          letter-spacing: -0.03em; line-height: 1;
          margin-bottom: 4px;
        }
        .counter-label { font-size: 0.72rem; font-weight: 600; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.05em; }

        /* Progress */
        .progress-card {
          background: var(--surface);
          border-radius: var(--r-lg);
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-sm);
          padding: 18px 22px;
          margin-bottom: 20px;
        }
        .progress-header {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 12px;
        }
        .progress-title { font-size: 0.82rem; font-weight: 600; color: var(--text-2); }
        .progress-pct {
          font-size: 1.1rem; font-weight: 800;
          color: var(--success); letter-spacing: -0.02em;
        }

        /* List */
        .list-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 12px;
        }
        .list-count {
          font-size: 0.72rem; font-weight: 600; color: var(--text-3);
          background: var(--surface-2); padding: 3px 10px;
          border-radius: var(--r-full);
          border: 1px solid var(--border);
        }

        .attendance-row {
          background: var(--surface);
          border: 1px solid var(--border-subtle);
          border-radius: var(--r);
          padding: 14px 16px;
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 8px;
          transition: transform var(--t) var(--ease), box-shadow var(--t) var(--ease);
        }
        .attendance-row:hover {
          transform: translateX(3px);
          box-shadow: var(--shadow-sm);
        }
        .attendance-row.is-new {
          animation: row-enter 0.4s var(--ease-spring, cubic-bezier(0.34,1.56,0.64,1)) both;
          border-color: rgba(5,150,105,0.25);
          background: rgba(5,150,105,0.02);
        }

        .att-avatar {
          width: 36px; height: 36px;
          border-radius: var(--r-sm);
          background: linear-gradient(135deg, var(--info-bg), #c7d2fe);
          color: var(--info); font-size: 0.75rem; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; margin-right: 12px;
        }
        .att-name { font-weight: 600; color: var(--text-1); font-size: 0.875rem; margin-bottom: 1px; }
        .att-cne  { font-size: 0.72rem; color: var(--text-3); }
        .att-right { display: flex; align-items: center; gap: 8px; }
        .confidence {
          font-size: 0.72rem; font-weight: 500; color: var(--text-3);
          background: var(--surface-2); padding: 2px 8px;
          border-radius: var(--r-full); border: 1px solid var(--border);
        }

        .empty-live {
          text-align: center; padding: 56px 20px;
          color: var(--text-3); font-size: 0.875rem;
        }
        .empty-live-icon {
          width: 56px; height: 56px; border-radius: var(--r-lg);
          background: var(--surface-2);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 14px;
          border: 1px solid var(--border);
        }

        @keyframes row-enter {
          from { opacity: 0; transform: translateY(-8px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="live-root">
        {/* Hero */}
        <div className="live-hero">
          <div className="live-badge">
            <div className="live-dot" />
            En direct
          </div>
          <h2 className="live-title">{session?.module.nom ?? '…'}</h2>
          <p className="live-subtitle">{session?.salle?.nom ?? 'Salle non définie'}</p>
        </div>

        {/* Counters */}
        <div className="live-counters">
          <div className="counter-card">
            <div className="counter-card-icon" style={{ background: 'var(--success-bg)' }}>
              <UserCheck size={18} color="var(--success)" />
            </div>
            <p className="counter-num" style={{ color: 'var(--success)' }}>{presents.length}</p>
            <p className="counter-label">Présents</p>
          </div>
          <div className="counter-card">
            <div className="counter-card-icon" style={{ background: 'var(--danger-bg)' }}>
              <UserX size={18} color="var(--danger)" />
            </div>
            <p className="counter-num" style={{ color: 'var(--danger)' }}>{absents.length}</p>
            <p className="counter-label">Absents</p>
          </div>
          <div className="counter-card">
            <div className="counter-card-icon" style={{ background: 'var(--info-bg)' }}>
              <Users size={18} color="var(--info)" />
            </div>
            <p className="counter-num" style={{ color: 'var(--info)' }}>{total}</p>
            <p className="counter-label">Total</p>
          </div>
        </div>

        {/* Progress */}
        {total > 0 && (
          <div className="progress-card">
            <div className="progress-header">
              <span className="progress-title">Taux de présence</span>
              <span className="progress-pct">{pct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        {/* List */}
        <div className="list-header">
          <p className="section-title">Présences enregistrées</p>
          <span className="list-count">{liveList.length} entrée{liveList.length > 1 ? 's' : ''}</span>
        </div>

        {liveList.length === 0 ? (
          <div className="empty-live">
            <div className="empty-live-icon">
              <Wifi size={22} color="var(--text-3)" />
            </div>
            <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>En attente des présences</p>
            <p>Les entrées apparaîtront ici en temps réel</p>
          </div>
        ) : (
          <div>
            {liveList.map((a) => {
              const initials = `${a.etudiant.prenom?.[0] ?? ''}${a.etudiant.nom?.[0] ?? ''}`.toUpperCase()
              return (
                <div key={a.id} className={`attendance-row${a.id === newId ? ' is-new' : ''}`}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div className="att-avatar">{initials}</div>
                    <div>
                      <p className="att-name">{a.etudiant.prenom} {a.etudiant.nom}</p>
                      <p className="att-cne">{a.etudiant.cne}</p>
                    </div>
                  </div>
                  <div className="att-right">
                    {a.confianceScore != null && (
                      <span className="confidence">{(a.confianceScore * 100).toFixed(0)}%</span>
                    )}
                    <span className={`badge ${a.statut === 'PRESENT' ? 'badge-success' : 'badge-danger'}`}>
                      {a.statut === 'PRESENT' && <span className="badge-dot" />}
                      {a.statut}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
