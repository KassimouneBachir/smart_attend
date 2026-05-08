import { View, Text, FlatList, StyleSheet, ActivityIndicator, Platform } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { useRoute, type RouteProp } from '@react-navigation/native'
import { useAuthStore } from '@/store/auth.store'
import { attendancesApi } from '@/api/attendances'
import { MOCK_RECORDS_BY_MODULE } from '@/data/mock'
import type { AppStackParams } from '@/navigation'

type Route = RouteProp<AppStackParams, 'ModuleDetail'>

const NAVY        = '#0B1F4B'
const GOLD        = '#C8960C'
const GREEN       = '#059669'
const GREEN_LIGHT = '#d1fae5'
const RED         = '#E11D48'
const RED_LIGHT   = '#fee2e2'
const AMBER       = '#D97706'
const THRESHOLD   = 67

export default function ModuleDetailScreen() {
  const { params } = useRoute<Route>()
  const user   = useAuthStore((s) => s.user)
  const isDemo = user?.id?.startsWith('demo-') ?? false

  const { data: records, isLoading } = useQuery({
    queryKey: ['records', user?.id, params.moduleId],
    queryFn: () => isDemo
      ? Promise.resolve(MOCK_RECORDS_BY_MODULE[params.moduleId] ?? [])
      : attendancesApi.myRecords(user!.id, params.moduleId),
    enabled: !!user,
  })

  const presents     = records?.filter((r) => r.statut === 'PRESENT').length ?? 0
  const total        = records?.length ?? 0
  const taux         = total > 0 ? (presents / total) * 100 : 0
  const clampedTaux  = Math.min(100, Math.max(0, taux))
  const barColor     = taux >= THRESHOLD ? GREEN : RED
  const rateColor    = taux >= THRESHOLD ? GOLD  : '#fca5a5'

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NAVY }} edges={['top']}>
      {/* Stats header */}
      <View style={s.header}>
        <Text style={s.moduleName} numberOfLines={2}>{params.moduleNom}</Text>
        <View style={s.tauxRow}>
          <Text style={[s.tauxValue, { color: rateColor }]}>{taux.toFixed(0)}%</Text>
          <View>
            <Text style={s.tauxDetail}>{presents} présences sur {total} séances</Text>
            {taux < THRESHOLD && (
              <Text style={s.tauxAlert}>⚠ En-dessous du seuil requis (67%)</Text>
            )}
          </View>
        </View>
        <View style={s.progressTrack}>
          <View style={[s.progressFill, { width: `${clampedTaux}%` as any, backgroundColor: barColor }]} />
          <View style={s.thresholdMark} />
        </View>
        <View style={s.progressLabels}>
          <Text style={s.progressLabel}>0%</Text>
          <Text style={[s.progressLabel, { color: AMBER }]}>67%</Text>
          <Text style={s.progressLabel}>100%</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={s.loadingWrap}>
          <ActivityIndicator size="large" color={NAVY} />
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          style={{ flex: 1, backgroundColor: '#F1F5F9' }}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          ListEmptyComponent={
            <View style={s.emptyState}>
              <Ionicons name="calendar-outline" size={40} color="#D1D5DB" />
              <Text style={s.emptyText}>Aucun enregistrement</Text>
            </View>
          }
          renderItem={({ item }) => {
            const isPresent = item.statut === 'PRESENT'
            const color     = isPresent ? GREEN : RED
            const bg        = isPresent ? GREEN_LIGHT : RED_LIGHT
            const date      = new Date(item.timestamp)
            const dateStr   = date.toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long' })
            const timeStr   = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
            return (
              <View style={s.row}>
                <View style={[s.iconWrap, { backgroundColor: bg }]}>
                  <Ionicons
                    name={isPresent ? 'checkmark-circle' : 'close-circle'}
                    size={22} color={color}
                  />
                </View>
                <View style={s.rowBody}>
                  <Text style={s.rowDate}>{dateStr}</Text>
                  <Text style={s.rowTime}>{timeStr}</Text>
                </View>
                <View style={[s.badge, { backgroundColor: bg }]}>
                  <Text style={[s.badgeText, { color }]}>{isPresent ? 'Présent' : 'Absent'}</Text>
                </View>
              </View>
            )
          }}
        />
      )}
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  header: {
    backgroundColor: NAVY,
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20,
  },
  moduleName: { fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.65)', marginBottom: 12 },
  tauxRow:    { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  tauxValue:  { fontSize: 52, fontWeight: '800', lineHeight: 56 },
  tauxDetail: { fontSize: 13, color: 'rgba(255,255,255,0.65)' },
  tauxAlert:  { fontSize: 12, color: '#fca5a5', marginTop: 4 },

  progressTrack: {
    height: 8, backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 4, overflow: 'hidden', marginBottom: 4,
  },
  progressFill:   { height: '100%', borderRadius: 4 },
  thresholdMark:  { position: 'absolute', left: '67%' as any, top: 0, bottom: 0, width: 2, backgroundColor: AMBER },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel:  { fontSize: 10, color: 'rgba(255,255,255,0.4)' },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5F9' },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 2 },
    }),
  },
  iconWrap:  { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowBody:   { flex: 1 },
  rowDate:   { fontSize: 14, fontWeight: '600', color: '#1f2937' },
  rowTime:   { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  badge:     { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '700' },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyText:  { fontSize: 14, color: '#9CA3AF' },
})
