import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Platform
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useQuery } from '@tanstack/react-query'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useAuthStore } from '@/store/auth.store'
import { attendancesApi } from '@/api/attendances'
import type { StudentHistory, Student, AttendanceRecord } from '@/types'
import type { AppStackParams } from '@/navigation'

type Nav = NativeStackNavigationProp<AppStackParams>

const GREEN = '#065f46'
const GREEN_LIGHT = '#d1fae5'
const RED = '#b91c1c'
const RED_LIGHT = '#fee2e2'
const BLUE = '#1e40af'
const BLUE_LIGHT = '#dbeafe'
const THRESHOLD = 67

// ─── Horizontal Bar Chart ────────────────────────────────────────────────────

function HorizontalBarChart({ data }: { data: StudentHistory[] }) {
  const max = Math.max(...data.map((d) => d.totalSeances), 1)
  return (
    <View style={s.chart}>
      {data.map((m, i) => {
        // Shorten module name to fit
        const words = m.moduleNom.split(' ')
        const shortName = words.length >= 2
          ? words.map((w) => w[0]).join('').toUpperCase().slice(0, 5)
          : m.moduleNom.slice(0, 6)
        const presentFrac = m.presences / max
        const absentFrac = m.absences / max
        return (
          <View key={i} style={s.chartRow}>
            <Text style={s.chartLabel}>{shortName}</Text>
            <View style={s.chartTrack}>
              <View style={[s.chartFillGreen, { flex: presentFrac }]} />
              <View style={[s.chartFillRed, { flex: absentFrac }]} />
              <View style={{ flex: 1 - presentFrac - absentFrac }} />
            </View>
            <Text style={s.chartCount}>{m.totalSeances}</Text>
          </View>
        )
      })}
      <View style={s.chartLegend}>
        <View style={s.legendItem}>
          <View style={[s.legendDot, { backgroundColor: GREEN }]} />
          <Text style={s.legendText}>Présences</Text>
        </View>
        <View style={s.legendItem}>
          <View style={[s.legendDot, { backgroundColor: RED }]} />
          <Text style={s.legendText}>Absences</Text>
        </View>
      </View>
    </View>
  )
}

// ─── Module Card ─────────────────────────────────────────────────────────────

function ModuleCard({ module, userId }: { module: StudentHistory; userId: string }) {
  const [expanded, setExpanded] = useState(false)

  const { data: records, isLoading: loadingRecords } = useQuery<AttendanceRecord[]>({
    queryKey: ['records', userId, module.moduleId],
    queryFn: () => attendancesApi.myRecords(userId, module.moduleId),
    enabled: expanded,
  })

  const isAlert = module.alertActive || module.taux < THRESHOLD
  const barColor = module.taux >= THRESHOLD ? GREEN : RED
  const clampedRate = Math.min(100, Math.max(0, module.taux))

  return (
    <TouchableOpacity
      style={[s.moduleCard, isAlert && s.moduleCardAlert]}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.88}
    >
      {/* Card Header */}
      <View style={s.moduleHeader}>
        <View style={{ flex: 1 }}>
          <View style={s.moduleTopRow}>
            <Text style={s.moduleName} numberOfLines={2}>{module.moduleNom}</Text>
            {isAlert && (
              <View style={s.alertBadge}>
                <Text style={s.alertBadgeText}>⚠ Alerte</Text>
              </View>
            )}
          </View>
          <Text style={s.moduleSubtitle}>
            {module.presences} présences · {module.absences} absences · {module.totalSeances} séances
          </Text>
        </View>
        <View style={[s.rateBubble, { backgroundColor: module.taux >= THRESHOLD ? GREEN_LIGHT : RED_LIGHT }]}>
          <Text style={[s.rateBubbleText, { color: barColor }]}>
            {module.taux.toFixed(0)}%
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={s.progressTrack}>
        <View style={[s.progressFill, { width: `${clampedRate}%` as any, backgroundColor: barColor }]} />
        {/* Threshold indicator at 67% */}
        <View style={[s.thresholdMark, { left: '67%' as any }]} />
      </View>
      <View style={s.progressLabels}>
        <Text style={s.progressLabelText}>0%</Text>
        <Text style={[s.progressLabelText, { color: '#f59e0b', fontWeight: '600' }]}>67%</Text>
        <Text style={s.progressLabelText}>100%</Text>
      </View>

      <Text style={s.expandHint}>{expanded ? '▲ Masquer' : '▼ Historique des séances'}</Text>

      {/* Expandable Session History */}
      {expanded && (
        <View style={s.historySection}>
          {loadingRecords ? (
            <ActivityIndicator size="small" color={GREEN} style={{ marginVertical: 8 }} />
          ) : records && records.length > 0 ? (
            <View style={s.historyChips}>
              {records.map((r) => {
                const isPresent = r.statut === 'PRESENT'
                const date = new Date(r.timestamp).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
                return (
                  <View
                    key={r.id}
                    style={[s.historyChip, { backgroundColor: isPresent ? GREEN_LIGHT : RED_LIGHT }]}
                  >
                    <Text style={[s.historyChipText, { color: isPresent ? GREEN : RED }]}>
                      {isPresent ? '✓' : '✗'} {date}
                    </Text>
                  </View>
                )
              })}
            </View>
          ) : (
            <Text style={s.historyEmpty}>Aucun enregistrement disponible.</Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  )
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>()
  const user = useAuthStore((s) => s.user) as Student | null

  const { data, isLoading, isError, refetch } = useQuery<StudentHistory[]>({
    queryKey: ['history', user?.id],
    queryFn: () => attendancesApi.myHistory(user!.id),
    enabled: !!user,
  })

  const modules = data ?? []
  const totalPresent = modules.reduce((sum, m) => sum + m.presences, 0)
  const totalAbsent = modules.reduce((sum, m) => sum + m.absences, 0)
  const totalSeances = totalPresent + totalAbsent
  const globalRate = totalSeances > 0 ? (totalPresent / totalSeances) * 100 : 0
  const alertModules = modules.filter((m) => m.alertActive || m.taux < THRESHOLD)

  const student = user as Student | null
  const userFullName = user ? `${user.prenom} ${user.nom}` : ''
  const initials = userFullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: GREEN }} edges={['top']}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Banner */}
        <View style={s.header}>
          <View style={s.avatarRow}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{userFullName}</Text>
              <Text style={s.filiere}>
                {student?.filiere?.code ?? 'Étudiant'} · CNE: {student?.cne ?? '—'}
              </Text>
              <Text style={s.date}>{today}</Text>
            </View>
          </View>

          <View style={s.globalStats}>
            <View style={s.statBanner}>
              <Text style={[s.statBannerValue, { color: globalRate >= THRESHOLD ? '#6ee7b7' : '#fca5a5' }]}>
                {globalRate.toFixed(1)}%
              </Text>
              <Text style={s.statBannerLabel}>Taux global</Text>
            </View>
            <View style={s.statBanner}>
              <Text style={[s.statBannerValue, { color: totalAbsent > 0 ? '#fca5a5' : '#6ee7b7' }]}>
                {totalAbsent}
              </Text>
              <Text style={s.statBannerLabel}>Absences</Text>
            </View>
            <View style={s.statBanner}>
              <Text style={s.statBannerValue}>{modules.length}</Text>
              <Text style={s.statBannerLabel}>Modules</Text>
            </View>
          </View>
        </View>

        <View style={s.body}>
          {/* Alert Box */}
          {alertModules.length > 0 && (
            <View style={s.alertBox}>
              <Text style={s.alertTitle}>⚠️  Attention — Seuil dépassé</Text>
              <Text style={s.alertDesc}>
                Vous risquez de perdre la validation dans {alertModules.length} module(s) :
              </Text>
              {alertModules.map((m) => (
                <Text key={m.moduleId} style={s.alertItem}>
                  • {m.moduleNom} — {m.taux.toFixed(0)}%
                </Text>
              ))}
            </View>
          )}

          {/* Stats Row */}
          <View style={s.statsRow}>
            {[
              { label: 'Présences', value: totalPresent, color: GREEN, bg: GREEN_LIGHT },
              { label: 'Absences', value: totalAbsent, color: RED, bg: RED_LIGHT },
              { label: 'Séances', value: totalSeances, color: BLUE, bg: BLUE_LIGHT },
              { label: 'Alertes', value: alertModules.length, color: '#92400e', bg: '#fef3c7' },
            ].map((stat, i) => (
              <View key={i} style={[s.statCard, { backgroundColor: stat.bg }]}>
                <Text style={[s.statValue, { color: stat.color }]}>{stat.value}</Text>
                <Text style={[s.statLabel, { color: stat.color }]}>{stat.label}</Text>
              </View>
            ))}
          </View>

          {/* Horizontal Bar Chart */}
          {modules.length > 0 && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Présences / Absences par module</Text>
              <HorizontalBarChart data={modules} />
            </View>
          )}

          {/* Module Cards */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Mes modules — Détail des présences</Text>

            {isLoading && (
              <ActivityIndicator size="large" color={GREEN} style={{ marginVertical: 24 }} />
            )}

            {isError && (
              <View style={s.errorBox}>
                <Text style={s.errorText}>Impossible de charger les données.</Text>
                <TouchableOpacity onPress={() => refetch()} style={s.retryBtn}>
                  <Text style={s.retryText}>Réessayer</Text>
                </TouchableOpacity>
              </View>
            )}

            {modules.map((m) => (
              <ModuleCard key={m.moduleId} module={m} userId={user!.id} />
            ))}

            {!isLoading && !isError && modules.length === 0 && (
              <Text style={s.empty}>Aucun module trouvé pour ce semestre.</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f1f5f9' },

  // Header
  header: {
    backgroundColor: GREEN,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
  },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '700', color: '#fff' },
  name: { fontSize: 17, fontWeight: '700', color: '#fff' },
  filiere: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  date: { fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 },
  globalStats: { flexDirection: 'row', gap: 10 },
  statBanner: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12, padding: 12, alignItems: 'center',
  },
  statBannerValue: { fontSize: 20, fontWeight: '800', color: '#fff' },
  statBannerLabel: { fontSize: 10, color: 'rgba(255,255,255,0.65)', marginTop: 2 },

  // Body
  body: { padding: 16 },

  // Alert
  alertBox: {
    backgroundColor: '#fef2f2',
    borderWidth: 1, borderColor: '#fecaca',
    borderRadius: 12, padding: 14, marginBottom: 14,
  },
  alertTitle: { fontSize: 14, fontWeight: '700', color: '#b91c1c', marginBottom: 4 },
  alertDesc: { fontSize: 12, color: '#dc2626', marginBottom: 4 },
  alertItem: { fontSize: 13, color: '#b91c1c', marginTop: 2 },

  // Stats Row
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 9, fontWeight: '500', marginTop: 2, textAlign: 'center' },

  // Section
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1f2937', marginBottom: 10 },

  // Horizontal Bar Chart
  chart: {
    backgroundColor: '#fff', borderRadius: 14, padding: 14,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 2 },
    }),
  },
  chartRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  chartLabel: { fontSize: 10, fontWeight: '600', color: '#6b7280', width: 36 },
  chartTrack: { flex: 1, flexDirection: 'row', height: 10, borderRadius: 5, backgroundColor: '#f3f4f6', overflow: 'hidden' },
  chartFillGreen: { backgroundColor: GREEN },
  chartFillRed: { backgroundColor: RED },
  chartCount: { fontSize: 10, color: '#9ca3af', width: 20, textAlign: 'right' },
  chartLegend: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: '#6b7280' },

  // Module Card
  moduleCard: {
    backgroundColor: '#fff',
    borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1.5, borderColor: '#e5e7eb',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 2 },
    }),
  },
  moduleCardAlert: { borderColor: '#fca5a5', backgroundColor: '#fff8f8' },
  moduleHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10, gap: 10 },
  moduleTopRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 4 },
  moduleName: { fontSize: 14, fontWeight: '700', color: '#1f2937', flex: 1 },
  moduleSubtitle: { fontSize: 12, color: '#9ca3af' },
  rateBubble: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  rateBubbleText: { fontSize: 13, fontWeight: '800' },

  // Alert Badge
  alertBadge: { backgroundColor: '#fee2e2', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  alertBadgeText: { fontSize: 10, fontWeight: '600', color: '#b91c1c' },

  // Progress
  progressTrack: { height: 8, backgroundColor: '#e5e7eb', borderRadius: 4, overflow: 'hidden', marginBottom: 2 },
  progressFill: { height: '100%', borderRadius: 4 },
  thresholdMark: {
    position: 'absolute', top: 0, bottom: 0, width: 2,
    backgroundColor: '#f59e0b', zIndex: 1,
  },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressLabelText: { fontSize: 9, color: '#9ca3af' },

  expandHint: { fontSize: 11, color: '#9ca3af', textAlign: 'center', marginTop: 4 },

  // History
  historySection: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  historyChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  historyChip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  historyChipText: { fontSize: 12, fontWeight: '500' },
  historyEmpty: { fontSize: 12, color: '#9ca3af', textAlign: 'center', paddingVertical: 8 },

  // Error / Empty
  errorBox: { alignItems: 'center', paddingVertical: 20 },
  errorText: { fontSize: 14, color: '#ef4444', marginBottom: 10 },
  retryBtn: { backgroundColor: GREEN, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  empty: { textAlign: 'center', color: '#9ca3af', fontSize: 14, paddingVertical: 24 },
})
