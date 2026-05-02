import { View, Text, FlatList, StyleSheet } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/auth.store'
import { attendancesApi } from '@/api/attendances'

const statusColor: Record<string, string> = {
  PRESENT: '#16A34A',
  ABSENT: '#DC2626',
  LATE: '#D97706',
  EXCUSED: '#6B7280',
}

export default function HistoryScreen() {
  const user = useAuthStore((s) => s.user)

  const { data, isLoading } = useQuery({
    queryKey: ['records', user?.id],
    queryFn: () => attendancesApi.myRecords(user!.id),
    enabled: !!user,
  })

  return (
    <View style={s.container}>
      <Text style={s.title}>Historique des présences</Text>
      {isLoading && <Text style={s.loading}>Chargement...</Text>}
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        renderItem={({ item }) => (
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.module}>{item.moduleNom}</Text>
              <Text style={s.date}>{new Date(item.timestamp).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
            <View style={[s.badge, { backgroundColor: statusColor[item.statut] + '22' }]}>
              <Text style={[s.badgeText, { color: statusColor[item.statut] }]}>{item.statut}</Text>
            </View>
          </View>
        )}
      />
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', paddingTop: 56 },
  title: { fontSize: 20, fontWeight: '700', color: '#111827', marginHorizontal: 16, marginBottom: 16 },
  loading: { color: '#9CA3AF', textAlign: 'center', marginTop: 24 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8, borderRadius: 10, padding: 14 },
  module: { fontSize: 14, fontWeight: '600', color: '#111827' },
  date: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '700' },
})
