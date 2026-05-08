import { View, Text, FlatList, StyleSheet, ActivityIndicator, Platform } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/auth.store'
import { attendancesApi } from '@/api/attendances'
import { MOCK_ALL_RECORDS } from '@/data/mock'
import type { AttendanceRecord } from '@/types'

const NAVY        = '#0B1F4B'
const GREEN       = '#059669'
const GREEN_LIGHT = '#d1fae5'
const RED         = '#E11D48'
const RED_LIGHT   = '#fee2e2'
const AMBER       = '#D97706'
const AMBER_LIGHT = '#fef3c7'

type IoniconsName = React.ComponentProps<typeof Ionicons>['name']

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: IoniconsName }> = {
  PRESENT:   { label: 'Présent',  color: GREEN,        bg: GREEN_LIGHT,  icon: 'checkmark-circle'  },
  ABSENT:    { label: 'Absent',   color: RED,          bg: RED_LIGHT,    icon: 'close-circle'      },
  LATE:      { label: 'Retard',   color: AMBER,        bg: AMBER_LIGHT,  icon: 'time'              },
  EXCUSED:   { label: 'Excusé',   color: '#6B7280',    bg: '#F3F4F6',    icon: 'shield-checkmark'  },
  CONTESTED: { label: 'Contesté', color: '#7C3AED',    bg: '#F5F3FF',    icon: 'alert-circle'      },
}

export default function HistoryScreen() {
  const user   = useAuthStore((s) => s.user)
  const isDemo = user?.id?.startsWith('demo-') ?? false

  const { data, isLoading } = useQuery<AttendanceRecord[]>({
    queryKey: ['records', user?.id],
    queryFn: () => isDemo
      ? Promise.resolve(MOCK_ALL_RECORDS)
      : attendancesApi.myRecords(user!.id),
    enabled: !!user,
  })

  const records = data ?? []

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NAVY }} edges={['top']}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Historique</Text>
        <Text style={s.headerSub}>
          {records.length} enregistrement{records.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        style={s.list}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={NAVY} style={{ marginTop: 48 }} />
          ) : (
            <View style={s.emptyState}>
              <Ionicons name="time-outline" size={48} color="#D1D5DB" />
              <Text style={s.emptyTitle}>Aucun enregistrement</Text>
              <Text style={s.emptySub}>Votre historique de présences apparaîtra ici.</Text>
            </View>
          )
        }
        renderItem={({ item }) => {
          const cfg     = STATUS_CONFIG[item.statut] ?? STATUS_CONFIG.ABSENT
          const date    = new Date(item.timestamp)
          const dateStr = date.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'long' })
          const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
          return (
            <View style={s.row}>
              <View style={[s.iconWrap, { backgroundColor: cfg.bg }]}>
                <Ionicons name={cfg.icon} size={22} color={cfg.color} />
              </View>
              <View style={s.rowBody}>
                <Text style={s.rowModule} numberOfLines={1}>{item.moduleNom}</Text>
                <Text style={s.rowDate}>{dateStr} · {timeStr}</Text>
              </View>
              <View style={[s.badge, { backgroundColor: cfg.bg }]}>
                <Text style={[s.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
              </View>
            </View>
          )
        }}
      />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  header: {
    backgroundColor: NAVY,
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  headerSub:   { fontSize: 13, color: 'rgba(255,255,255,0.55)', marginTop: 2 },

  list: { flex: 1, backgroundColor: '#F1F5F9' },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 2 },
    }),
  },
  iconWrap: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  rowBody:  { flex: 1 },
  rowModule: { fontSize: 14, fontWeight: '600', color: '#1f2937' },
  rowDate:   { fontSize: 12, color: '#9CA3AF', marginTop: 2 },

  badge:     { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '700' },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#374151', marginTop: 4 },
  emptySub:   { fontSize: 13, color: '#9CA3AF', textAlign: 'center' },
})
