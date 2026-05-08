import { useState, useRef, useEffect } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Platform, Animated,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useQuery } from '@tanstack/react-query'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useAuthStore } from '@/store/auth.store'
import { attendancesApi } from '@/api/attendances'
import { MOCK_HISTORY } from '@/data/mock'
import type { StudentHistory, Student } from '@/types'
import type { AppStackParams } from '@/navigation'

type Nav = NativeStackNavigationProp<AppStackParams>

const NAVY        = '#0B1F4B'
const GOLD        = '#C8960C'
const GREEN       = '#059669'
const GREEN_LIGHT = '#d1fae5'
const RED         = '#E11D48'
const RED_LIGHT   = '#fee2e2'
const AMBER       = '#D97706'
const AMBER_LIGHT = '#fef3c7'
const THRESHOLD   = 67

// ─── Animated count-up ────────────────────────────────────────────────────────

function useCountUp(target: number, duration = 900, delay = 300) {
  const [value, setValue] = useState(0)
  const anim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!target) return
    const id = anim.addListener(({ value: v }) => setValue(Math.round(v * 10) / 10))
    Animated.timing(anim, { toValue: target, duration, delay, useNativeDriver: false }).start()
    return () => anim.removeListener(id)
  }, [target])
  return value
}

// ─── Stat card ────────────────────────────────────────────────────────────────

type IoniconName = React.ComponentProps<typeof Ionicons>['name']

function StatCard({ label, value, color, bg, icon, delay }: {
  label: string; value: number; color: string; bg: string; icon: IoniconName; delay: number
}) {
  const anim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay, useNativeDriver: true, tension: 70, friction: 11 }).start()
  }, [])
  return (
    <Animated.View style={[
      s.statCard, { backgroundColor: bg },
      { opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }) }] },
    ]}>
      <View style={[s.statIconWrap, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={17} color={color} />
      </View>
      <Text style={[s.statValue, { color }]}>{value}</Text>
      <Text style={[s.statLabel, { color }]}>{label}</Text>
    </Animated.View>
  )
}

// ─── Bar row (animated) ───────────────────────────────────────────────────────

function BarRow({ item, index, max }: { item: StudentHistory; index: number; max: number }) {
  const barAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(barAnim, {
      toValue: 1, duration: 650, delay: index * 90 + 500, useNativeDriver: false,
    }).start()
  }, [])

  const words     = item.moduleNom.split(' ')
  const shortName = words.length >= 2 ? words.map((w) => w[0]).join('').toUpperCase().slice(0, 4) : item.moduleNom.slice(0, 5)
  const pFrac     = item.presences / max
  const aFrac     = item.absences  / max

  return (
    <View style={s.chartRow}>
      <Text style={s.chartLabel}>{shortName}</Text>
      <View style={s.chartTrack}>
        <Animated.View style={[s.chartFillGreen, {
          width: barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', `${pFrac * 100}%`] }),
        }]} />
        <Animated.View style={[s.chartFillRed, {
          width: barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', `${aFrac * 100}%`] }),
        }]} />
      </View>
      <Text style={s.chartCount}>{item.totalSeances}</Text>
    </View>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>()
  const user       = useAuthStore((s) => s.user) as Student | null
  const isDemo     = user?.id?.startsWith('demo-') ?? false

  const { data, isLoading, isError, refetch } = useQuery<StudentHistory[]>({
    queryKey: ['history', user?.id],
    queryFn: () => isDemo ? Promise.resolve(MOCK_HISTORY) : attendancesApi.myHistory(user!.id),
    enabled: !!user,
  })

  const modules      = data ?? []
  const totalPresent = modules.reduce((s, m) => s + m.presences, 0)
  const totalAbsent  = modules.reduce((s, m) => s + m.absences, 0)
  const totalSeances = totalPresent + totalAbsent
  const globalRate   = totalSeances > 0 ? (totalPresent / totalSeances) * 100 : 0
  const alertModules = modules.filter((m) => m.alertActive || m.taux < THRESHOLD)
  const max          = Math.max(...modules.map((m) => m.totalSeances), 1)

  const student      = user as Student | null
  const userFullName = user ? `${user.prenom} ${user.nom}` : ''
  const initials     = userFullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
  const today        = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

  const displayRate = useCountUp(globalRate, 1000, 400)

  // Header entrance
  const headerAnim = useRef(new Animated.Value(0)).current
  const bodyAnim   = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.sequence([
      Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 12 }),
      Animated.timing(bodyAnim,   { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start()
  }, [])

  // Alert slide-in
  const alertAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!alertModules.length) return
    Animated.spring(alertAnim, { toValue: 1, delay: 600, useNativeDriver: true, tension: 65, friction: 11 }).start()
  }, [alertModules.length])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NAVY }} edges={['top']}>
      <ScrollView style={s.scroll} contentContainerStyle={{ paddingBottom: 48 }} showsVerticalScrollIndicator={false}>

        {/* ── Hero ─────────────────────────────────────────────────── */}
        <Animated.View style={[s.header, {
          opacity: headerAnim,
          transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }],
        }]}>
          {/* decorative circles */}
          <View style={s.decoCircle1} pointerEvents="none" />
          <View style={s.decoCircle2} pointerEvents="none" />

          {/* Avatar + info */}
          <View style={s.avatarRow}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{userFullName}</Text>
              <Text style={s.filiere}>{student?.filiere?.code ?? 'Étudiant'} · {student?.cne ?? '—'}</Text>
              <Text style={s.date}>{today}</Text>
            </View>
          </View>

          {/* Big rate display */}
          <View style={s.rateRow}>
            <View style={s.rateCard}>
              <Text style={s.rateValue}>{displayRate.toFixed(1)}%</Text>
              <Text style={s.rateLabel}>Taux de présence global</Text>
            </View>
            <View style={s.miniStats}>
              {[
                { label: 'Présences', value: totalPresent },
                { label: 'Absences',  value: totalAbsent  },
                { label: 'Modules',   value: modules.length },
              ].map((item, i) => (
                <View key={i} style={s.miniBanner}>
                  <Text style={s.miniBannerVal}>{item.value}</Text>
                  <Text style={s.miniBannerLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* ── Body ─────────────────────────────────────────────────── */}
        <Animated.View style={[s.body, { opacity: bodyAnim }]}>

          {/* Alert */}
          {alertModules.length > 0 && (
            <Animated.View style={[s.alertBox, {
              opacity: alertAnim,
              transform: [{ translateY: alertAnim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }],
            }]}>
              <View style={s.alertHeader}>
                <Ionicons name="warning" size={16} color={RED} />
                <Text style={s.alertTitle}> {alertModules.length} module{alertModules.length > 1 ? 's' : ''} en alerte</Text>
              </View>
              {alertModules.map((m) => (
                <Text key={m.moduleId} style={s.alertItem}>· {m.moduleNom} — {m.taux.toFixed(0)}%</Text>
              ))}
            </Animated.View>
          )}

          {/* Stat cards */}
          <View style={s.statsRow}>
            <StatCard label="Présences" value={totalPresent}        color={GREEN} bg={GREEN_LIGHT}  icon="checkmark-circle" delay={200} />
            <StatCard label="Absences"  value={totalAbsent}         color={RED}   bg={RED_LIGHT}    icon="close-circle"     delay={300} />
            <StatCard label="Séances"   value={totalSeances}        color={NAVY}  bg="#e8edf5"      icon="calendar"         delay={400} />
            <StatCard label="Alertes"   value={alertModules.length} color={AMBER} bg={AMBER_LIGHT}  icon="alert-circle"     delay={500} />
          </View>

          {/* Chart */}
          {isLoading && <ActivityIndicator size="large" color={NAVY} style={{ marginVertical: 32 }} />}
          {isError && (
            <View style={s.errorBox}>
              <Ionicons name="cloud-offline-outline" size={36} color="#D1D5DB" />
              <Text style={s.errorText}>Données non disponibles</Text>
              <TouchableOpacity onPress={() => refetch()} style={s.retryBtn}>
                <Text style={s.retryText}>Réessayer</Text>
              </TouchableOpacity>
            </View>
          )}

          {modules.length > 0 && (
            <View style={s.chartCard}>
              <View style={s.chartCardHeader}>
                <Ionicons name="bar-chart" size={15} color={NAVY} />
                <Text style={s.chartCardTitle}> Présences / Absences par module</Text>
              </View>
              {modules.map((m, i) => <BarRow key={m.moduleId} item={m} index={i} max={max} />)}
              <View style={s.chartLegend}>
                <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: GREEN }]} /><Text style={s.legendText}>Présences</Text></View>
                <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: RED   }]} /><Text style={s.legendText}>Absences</Text></View>
              </View>
            </View>
          )}

          {/* CTA to Modules tab */}
          {modules.length > 0 && (
            <TouchableOpacity style={s.ctaBtn} activeOpacity={0.85}>
              <Ionicons name="layers-outline" size={18} color={NAVY} />
              <Text style={s.ctaText}>Voir le détail par module</Text>
              <Ionicons name="chevron-forward" size={16} color={NAVY} />
            </TouchableOpacity>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F1F5F9' },

  // Header
  header: {
    backgroundColor: NAVY,
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 32,
    overflow: 'hidden',
  },
  decoCircle1: {
    position: 'absolute', width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(200,150,12,0.07)', right: -70, top: -70,
  },
  decoCircle2: {
    position: 'absolute', width: 140, height: 140, borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.04)', left: -40, bottom: -40,
  },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  avatar: {
    width: 54, height: 54, borderRadius: 17,
    backgroundColor: 'rgba(200,150,12,0.2)',
    borderWidth: 2, borderColor: GOLD,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: '#fff' },
  name:    { fontSize: 16, fontWeight: '700', color: '#fff' },
  filiere: { fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  date:    { fontSize: 11, color: 'rgba(255,255,255,0.4)',  marginTop: 2 },

  rateRow: { gap: 12 },
  rateCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    marginBottom: 0,
  },
  rateValue: { fontSize: 40, fontWeight: '900', color: GOLD, letterSpacing: -1, lineHeight: 44 },
  rateLabel: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 2 },

  miniStats: { flexDirection: 'row', gap: 8 },
  miniBanner: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12, padding: 10, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  miniBannerVal:   { fontSize: 18, fontWeight: '800', color: '#fff' },
  miniBannerLabel: { fontSize: 10, color: 'rgba(255,255,255,0.55)', marginTop: 2 },

  // Body
  body: { padding: 16, marginTop: -8 },

  // Alert
  alertBox: {
    backgroundColor: RED_LIGHT,
    borderRadius: 14, padding: 14, marginBottom: 14,
    borderLeftWidth: 3, borderLeftColor: RED,
    borderWidth: 1, borderColor: '#fca5a5',
  },
  alertHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  alertTitle:  { fontSize: 13, fontWeight: '700', color: RED },
  alertItem:   { fontSize: 12, color: RED, marginTop: 3, paddingLeft: 4 },

  // Stats
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statCard: {
    flex: 1, borderRadius: 14, padding: 12, alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 2 },
    }),
  },
  statIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  statValue:    { fontSize: 20, fontWeight: '800' },
  statLabel:    { fontSize: 9, fontWeight: '600', marginTop: 2, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.3 },

  // Chart
  chartCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 2 },
    }),
  },
  chartCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  chartCardTitle:  { fontSize: 13, fontWeight: '700', color: '#1f2937' },
  chartRow:        { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  chartLabel:      { fontSize: 10, fontWeight: '600', color: '#6b7280', width: 36 },
  chartTrack:      { flex: 1, flexDirection: 'row', height: 10, borderRadius: 5, backgroundColor: '#f3f4f6', overflow: 'hidden' },
  chartFillGreen:  { height: '100%', backgroundColor: GREEN },
  chartFillRed:    { height: '100%', backgroundColor: RED   },
  chartCount:      { fontSize: 10, color: '#9ca3af', width: 20, textAlign: 'right' },
  chartLegend:     { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 10 },
  legendItem:      { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot:       { width: 8, height: 8, borderRadius: 4 },
  legendText:      { fontSize: 11, color: '#6b7280' },

  // CTA
  ctaBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    borderWidth: 1.5, borderColor: '#e5e7eb',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 1 },
    }),
  },
  ctaText: { flex: 1, fontSize: 14, fontWeight: '600', color: NAVY },

  // Error
  errorBox:  { alignItems: 'center', paddingVertical: 32, gap: 8 },
  errorText: { fontSize: 14, color: '#9CA3AF' },
  retryBtn:  { backgroundColor: NAVY, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8, marginTop: 4 },
  retryText: { color: '#fff', fontWeight: '600', fontSize: 13 },
})
