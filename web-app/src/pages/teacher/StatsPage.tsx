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

  if (isLoading) return <p className="text-gray-500">Chargement des statistiques...</p>

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">{data?.moduleNom}</h2>
      <p className="text-gray-500 mb-6">{data?.totalSeances} séances — {data?.totalEtudiants} étudiants</p>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Étudiant</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Présences</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Taux</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data?.presences.map((p) => (
              <tr key={p.etudiantId}>
                <td className="px-4 py-3 text-sm text-gray-800">{p.prenom} {p.nom}</td>
                <td className="px-4 py-3 text-sm text-gray-600 text-right">{p.count} / {data.totalSeances}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    p.taux >= 67 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {p.taux.toFixed(0)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
