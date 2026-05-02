import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useAuthStore } from '@/store/auth.store'
import { attendancesApi } from '@/api/attendances'
import type { AppStackParams } from '@/navigation'

type Nav = NativeStackNavigationProp<AppStackParams>

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>()
  const user = useAuthStore((s) => s.user)

  const { data, isLoading } = useQuery({
    queryKey: ['history', user?.id],
    queryFn: () => attendancesApi.myHistory(user!.id),
    enabled: !!user,
  })

  const globalRate = data?.length
    ? data.reduce((sum, m) => sum + m.taux, 0) / data.length
    : 0

  const alerts = data?.filter((m) => m.alertActive) ?? []

  return (
    <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.greeting}>Bonjour, {user?.prenom} 👋</Text>
        <Text style={s.subtitle}>Tableau de bord étudiant</Text>
      </View>

      {/* Taux global */}
      <View style={s.rateCard}>
        <Text style={s.rateLabel}>Taux de présence global</Text>
        <Text style={[s.rateValue, { color: globalRate >= 67 ? '#16A34A' : '#DC2626' }]}>
          {globalRate.toFixed(0)}%
        </Text>
      </View>

      {/* Alertes */}
      {alerts.length > 0 && (
        <View style={s.alertBox}>
          <Text style={s.alertTitle}>⚠️ Seuil d'absence dépassé</Text>
          {alerts.map((m) => (
            <Text key={m.moduleId} style={s.alertItem}>• {m.moduleNom} ({m.taux.toFixed(0)}%)</Text>
          ))}
        </View>
      )}

      {/* Modules */}
      <Text style={s.sectionTitle}>Mes modules</Text>
      {isLoading && <Text style={s.loading}>Chargement...</Text>}
      {data?.map((m) => (
        <TouchableOpacity
          key={m.moduleId}
          style={s.moduleCard}
          onPress={() => navigation.navigate('ModuleDetail', { moduleId: m.moduleId, moduleNom: m.moduleNom })}
        >
          <View style={{ flex: 1 }}>
            <Text style={s.moduleName}>{m.moduleNom}</Text>
            <Text style={s.moduleDetail}>{m.presences} présences / {m.totalSeances} séances</Text>
          </View>
          <Text style={[s.moduleTaux, { color: m.taux >= 67 ? '#16A34A' : '#DC2626' }]}>
            {m.taux.toFixed(0)}%
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { backgroundColor: '#0054A6', padding: 24, paddingTop: 56 },
  greeting: { fontSize: 22, fontWeight: '700', color: '#fff' },
  subtitle: { fontSize: 13, color: '#BFDBFE', marginTop: 2 },
  rateCard: { margin: 16, backgroundColor: '#fff', borderRadius: 12, padding: 20, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  rateLabel: { fontSize: 14, color: '#6B7280' },
  rateValue: { fontSize: 48, fontWeight: '800', marginTop: 4 },
  alertBox: { marginHorizontal: 16, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: 10, padding: 14, marginBottom: 8 },
  alertTitle: { fontSize: 14, fontWeight: '600', color: '#DC2626', marginBottom: 6 },
  alertItem: { fontSize: 13, color: '#B91C1C' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#374151', marginHorizontal: 16, marginTop: 8, marginBottom: 8 },
  loading: { color: '#9CA3AF', textAlign: 'center', marginTop: 16 },
  moduleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8, borderRadius: 10, padding: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  moduleName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  moduleDetail: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  moduleTaux: { fontSize: 18, fontWeight: '700' },
})
