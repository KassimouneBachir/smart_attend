import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { sessionsApi } from '@/api/sessions'
import { useAuthStore } from '@/store/auth.store'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)

  const { data, isLoading } = useQuery({
    queryKey: ['sessions', 'today'],
    queryFn: () => sessionsApi.list({ statut: 'OPEN' }),
  })

  if (isLoading) return <p className="text-gray-500">Chargement...</p>

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Tableau de bord</h2>
      <p className="text-gray-500 mb-6">Bonjour, {user?.prenom} {user?.nom}</p>

      <h3 className="text-lg font-semibold text-gray-700 mb-3">Séances en cours</h3>

      {data?.content.length === 0 && (
        <p className="text-gray-400 text-sm">Aucune séance ouverte actuellement.</p>
      )}

      <div className="grid gap-4">
        {data?.content.map((session) => (
          <div key={session.id} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800">{session.module.nom}</p>
              <p className="text-sm text-gray-500">
                {session.salle?.nom} — {format(new Date(session.dateDebut), 'HH:mm', { locale: fr })}
              </p>
            </div>
            <Link
              to={`/seances/${session.id}/live`}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md"
            >
              Voir en direct
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
