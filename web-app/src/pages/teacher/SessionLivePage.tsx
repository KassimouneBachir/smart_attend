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

  // Initialise la liste avec les données existantes
  useEffect(() => {
    if (initialAttendances) setLiveList(initialAttendances)
  }, [initialAttendances])

  // WebSocket — mise à jour temps réel
  useEffect(() => {
    if (!id) return

    const sub = subscribeToSession(id, (event: LiveAttendanceEvent) => {
      if (event.type === 'PRESENCE_ADDED' && event.attendance) {
        setLiveList((prev) => {
          const exists = prev.some((a) => a.id === event.attendance!.id)
          return exists ? prev : [event.attendance!, ...prev]
        })
      }
      if (event.type === 'SESSION_CLOSED') {
        queryClient.invalidateQueries({ queryKey: ['session', id] })
      }
    })

    return () => {
      sub?.unsubscribe()
      disconnectWebSocket()
    }
  }, [id, queryClient])

  const presents = liveList.filter((a) => a.statut === 'PRESENT')
  const absents = liveList.filter((a) => a.statut === 'ABSENT')

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{session?.module.nom}</h2>
        <p className="text-gray-500">{session?.salle?.nom}</p>
        <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700">
          EN DIRECT
        </span>
      </div>

      {/* Compteur */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-green-700">{presents.length}</p>
          <p className="text-sm text-green-600">Présents</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-red-700">{absents.length}</p>
          <p className="text-sm text-red-600">Absents</p>
        </div>
      </div>

      {/* Liste en temps réel */}
      <h3 className="text-lg font-semibold text-gray-700 mb-3">Présences enregistrées</h3>
      <div className="space-y-2">
        {liveList.map((attendance) => (
          <div
            key={attendance.id}
            className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between"
          >
            <div>
              <p className="font-medium text-gray-800">
                {attendance.etudiant.prenom} {attendance.etudiant.nom}
              </p>
              <p className="text-xs text-gray-500">{attendance.etudiant.cne}</p>
            </div>
            <div className="flex items-center gap-3">
              {attendance.confianceScore && (
                <span className="text-xs text-gray-400">
                  {(attendance.confianceScore * 100).toFixed(0)}%
                </span>
              )}
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                attendance.statut === 'PRESENT' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {attendance.statut}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
