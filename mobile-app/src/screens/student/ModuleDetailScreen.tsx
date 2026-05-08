import { useState, useRef, useEffect } from 'react'
import {
  View, Text, FlatList, StyleSheet,
  ActivityIndicator, Platform, Animated,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { useRoute, type RouteProp } from '@react-navigation/native'
import { useAuthStore } from '@/store/auth.store'
import { attendancesApi } from '@/api/attendances'
import { MOCK_RECORDS_BY_MODULE } from '@/data/mock'
import type { AppStackParams } from '@/navigation'
import type { AttendanceRecord } from '@/types'

type Route = RouteProp<AppStackParams, 'ModuleDetail'>

const NAVY        = '#0B1F4B'
const GOLD        = '#C8960C'
const GREEN       = '#059669'
const GREEN_LIGHT = '#d1fae5'
const RED         = '#E11D48'
const RED_LIGHT   = '#fee2e2'
const AMBER       = '#D97706'
const THRESHOLD   = 67

// ─── Séance row with slide-in animation ──────────────────────────────────────

function SeanceRow({ item, index }: { item: AttendanceRecord; index: number }) {
  const anim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1, delay: index * 60,
      useNativeDriver: true, tension: 65, friction: 11,
    }).start()
  }, [])

  const isPresent = item.statut === 'PRESENT'
  const isLate    = item.statut === 'LATE'
  const color = isPresent ? GREEN : isLate ? AMBER : RED
  const bg    = isPresent ? GREEN_LIGHT : isLate ? '#fef3c7' : RED_LIGHT
  const icon: React.ComponentProps<typeof Ionicons>['name'] = isPresent
    ? 'checkmark-circle' : isLate ? 'time' : 'close-circle'
  const label = isPresent ? 'Présent' : isLate ? 'Retard' : 'Absent'

  const date    = new Date(item.timestamp)
  const dateStr = date.toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long' })
  const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }],
      marginBottom: 10,
    }}>
      <View style={s.row}>
        <View style={[s.iconWrap, { backgroundColor: bg }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <View style={s.rowBody}>
          <Text style={s.rowDate}>{dateStr}</Text>
          <Text style={s.rowTime}>{timeStr}</Text>
        </View>
        <View style={[s.badge, { backgroundColor: bg }]}>
          <Text style={[s.badgeText, { color }]}>{label}</Text>
        </View>
      </View>
    </Animated.View>
  )
}

// ─── Module detail ────────────────────────────────────────────────────────────

export default function ModuleDetailScreen() {
  const { params } = useRoute<Route>()
  const user   = useAuthStore((s) => s.user)
  const isDemo = user?.id?.startsWith('demo-') ?? false

  const { data: records, isLoading } = useQuery<AttendanceRecord[]>({
    queryKey: ['records', user?.id, params.moduleId],
    queryFn: () => isDemo
      ? Promise.resolve(MOCK_RECORDS_BY_MODULE[params.moduleId] ?? [])
      : attendancesApi.myRecords(user!.id, params.moduleId),
    enabled: !!user,
  })

  const presents    = records?.filter((r) => r.statut === 'PRESENT').length ?? 0
  const total       = records?.length ?? 0
  const taux        = total > 0 ? (presents / total) * 100 : 0
  const barColor    = taux >= THRESHOLD ? GREEN : RED
  const rateColor   = taux >= THRESHOLD ? GOLD  : '#fca5a5'

  // Header entrance
  const headerAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 12 }).start()
  }, [])

  // Animated progress bar
  const progressAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!total) return
    Animated.timing(progressAnim, {
      toValue: Math.min(taux, 100), duration: 900, delay: 300, useNativeDriver: false,
    }).start()
  }, [total])

  // Count-up taux
  const [displayTaux, setDisplayTaux] = useState(0)
  const countAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!taux) return
    const id = countAnim.addListener(({ value }) => setDisplayTaux(Math.round(value)))
    Animated.timing(countAnim, { toValue: taux, duration: 900, delay: 300, useNativeDriver: false }).start()
    return () => countAnim.removeListener(id)
  }, [taux])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NAVY }} edges={['top']}>
      {/* Header */}
      <Animated.View style={[s.header, {
        opacity: headerAnim,
        transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
      }]}>
        <View style={s.decoCircle} pointerEvents="none" />
        <Text style={s.moduleName} numberOfLines={2}>{params.moduleNom}</Text>

        <View style={s.tauxRow}>
          <Text style={[s.tauxValue, { color: rateColor }]}>{displayTaux}%</Text>
          <View>
            <Text style={s.tauxDetail}>{presents} présences sur {total} séances</Text>
            {taux > 0 && taux < THRESHOLD && (
              <Text style={s.tauxWarning}>⚠ Seuil minimum non atteint (67%)</Text>
            )}
          </View>
        </View>

        <View style={s.progressTrack}>
          <Animated.View style={[s.progressFill, {
            width: progressAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
            backgroundColor: barColor,
          }]} />
          <View style={s.thresholdMark} />
        </View>
        <View style={s.progressLabels}>
          <Text style={s.progressLabel}>0%</Text>
          <Text style={[s.progressLabel, { color: AMBER }]}>67%</Text>
          <Text style={s.progressLabel}>100%</Text>
        </View>
      </Animated.View>

      {/* Séances */}
      {isLoading ? (
        <View style={s.loadingWrap}>
          <ActivityIndicator size="large" color={NAVY} />
          <Text style={s.loadingText}>Chargement des séances…</Text>
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          style={{ flex: 1, backgroundColor: '#F1F5F9' }}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            records && records.length > 0 ? (
              <Text style={s.listHeader}>{records.length} séance{records.length !== 1 ? 's' : ''}</Text>
            ) : null
          }
          ListEmptyComponent={
            <View style={s.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#D1D5DB" />
              <Text style={s.emptyTitle}>Aucune séance enregistrée</Text>
              <Text style={s.emptySub}>Les séances de ce module apparaîtront ici.</Text>
            </View>
          }
          renderItem={({ item, index }) => <SeanceRow item={item} index={index} />}
        />
      )}
    </SafeAreaView>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  header: {
    backgroundColor: NAVY,
    paddingHorizontal: 20, paddingTop: 14, paddingBottom: 22,
    overflow: 'hidden',
  },
  decoCircle: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(200,150,12,0.07)', right: -50, top: -60,
  },
  moduleName:  { fontSize: 15, fontWeight: '700', color: 'rgba(255,255,255,0.7)', marginBottom: 12 },
  tauxRow:     { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  tauxValue:   { fontSize: 54, fontWeight: '900', lineHeight: 58, letterSpacing: -2 },
  tauxDetail:  { fontSize: 13, color: 'rgba(255,255,255,0.65)' },
  tauxWarning: { fontSize: 12, color: '#fca5a5', marginTop: 4 },

  progressTrack:  { height: 8, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 4, overflow: 'hidden', marginBottom: 4 },
  progressFill:   { height: '100%', borderRadius: 4 },
  thresholdMark:  { position: 'absolute', left: '67%' as any, top: 0, bottom: 0, width: 2, backgroundColor: AMBER },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel:  { fontSize: 10, color: 'rgba(255,255,255,0.4)' },

  listHeader:  { fontSize: 12, fontWeight: '700', color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5F9', gap: 10 },
  loadingText: { fontSize: 13, color: '#9CA3AF' },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 14, padding: 14,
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
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#374151', marginTop: 4 },
  emptySub:   { fontSize: 13, color: '#9CA3AF', textAlign: 'center' },
})
