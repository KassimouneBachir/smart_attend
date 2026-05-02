import { View, Text, FlatList, StyleSheet } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { useRoute, type RouteProp } from '@react-navigation/native'
import { useAuthStore } from '@/store/auth.store'
import { attendancesApi } from '@/api/attendances'
import type { AppStackParams } from '@/navigation'

type Route = RouteProp<AppStackParams, 'ModuleDetail'>

export default function ModuleDetailScreen() {
  const { params } = useRoute<Route>()
  const user = useAuthStore((s) => s.user)

  const { data: records, isLoading } = useQuery({
    queryKey: ['records', user?.id, params.moduleId],
    queryFn: () => attendancesApi.myRecords(user!.id, params.moduleId),
    enabled: !!user,
  })

  const presents = records?.filter((r) => r.statut === 'PRESENT').length ?? 0
  const total = records?.length ?? 0
  const taux = total > 0 ? (presents / total) * 100 : 0

  return (
    <View style={s.container}>
      <View style={s.stats}>
        <Text style={s.moduleName}>{params.moduleNom}</Text>
        <Text style={[s.taux, { color: taux >= 67 ? '#16A34A' : '#DC2626' }]}>{taux.toFixed(0)}%</Text>
        <Text style={s.detail}>{presents} présences sur {total} séances</Text>
      </View>

      {isLoading && <Text style={s.loading}>Chargement...</Text>}

      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Text style={s.date}>
              {new Date(item.timestamp).toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short' })}
            </Text>
            <Text style={[s.statut, { color: item.statut === 'PRESENT' ? '#16A34A' : '#DC2626' }]}>
              {item.statut}
            </Text>
          </View>
        )}
      />
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  stats: { backgroundColor: '#0054A6', padding: 24, alignItems: 'center' },
  moduleName: { fontSize: 16, color: '#BFDBFE', fontWeight: '600' },
  taux: { fontSize: 52, fontWeight: '800', color: '#fff', marginVertical: 4 },
  detail: { fontSize: 13, color: '#93C5FD' },
  loading: { color: '#9CA3AF', textAlign: 'center', marginTop: 24 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 8, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12 },
  date: { fontSize: 14, color: '#374151' },
  statut: { fontSize: 13, fontWeight: '700' },
})
