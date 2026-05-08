import { useRef, useEffect } from 'react'
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Platform, Animated,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useAuthStore } from '@/store/auth.store'
import { attendancesApi } from '@/api/attendances'
import { MOCK_HISTORY } from '@/data/mock'
import type { StudentHistory } from '@/types'
import type { AppStackParams } from '@/navigation'

type Nav = NativeStackNavigationProp<AppStackParams>

const NAVY        = '#0B1F4B'
const GOLD        = '#C8960C'
const GREEN       = '#059669'
const GREEN_LIGHT = '#d1fae5'
const RED         = '#E11D48'
const RED_LIGHT   = '#fee2e2'
const AMBER       = '#D97706'
const THRESHOLD   = 67

// ─── Module card with all animations ─────────────────────────────────────────

function ModuleCard({ module, index, onPress }: {
  module: StudentHistory
  index: number
  onPress: () => void
}) {
  // Stagger entrance
  const entranceAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(entranceAnim, {
      toValue: 1, delay: index * 75,
      useNativeDriver: true, tension: 65, friction: 11,
    }).start()
  }, [])

  // Animated progress bar
  const progressAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: Math.min(module.taux, 100),
      duration: 850, delay: index * 75 + 350,
      useNativeDriver: false,
    }).start()
  }, [])

  // Scale on press
  const scaleAnim = useRef(new Animated.Value(1)).current
  const pressIn  = () => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 0 }).start()
  const pressOut = () => Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true, speed: 20 }).start()

  // Alert pulse
  const pulseAnim = useRef(new Animated.Value(1)).current
  const isAlert   = module.alertActive || module.taux < THRESHOLD
  useEffect(() => {
    if (!isAlert) return
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.12, duration: 750, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 750, useNativeDriver: true }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [isAlert])

  const barColor = module.taux >= THRESHOLD ? GREEN : RED

  return (
    <Animated.View style={{
      opacity: entranceAnim,
      transform: [
        { scale: scaleAnim },
        { translateY: entranceAnim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
      ],
      marginBottom: 12,
    }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        activeOpacity={1}
        style={[s.card, isAlert && s.cardAlert]}
      >
        {/* Top row */}
        <View style={s.cardTop}>
          <View style={[s.moduleIcon, { backgroundColor: isAlert ? RED_LIGHT : '#e8edf5' }]}>
            <Ionicons name="book-outline" size={18} color={isAlert ? RED : NAVY} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={s.nameLine}>
              <Text style={s.moduleName} numberOfLines={2}>{module.moduleNom}</Text>
              {isAlert && (
                <Animated.View style={[s.alertBadge, { transform: [{ scale: pulseAnim }] }]}>
                  <Ionicons name="warning" size={10} color={RED} />
                  <Text style={s.alertBadgeText}> Alerte</Text>
                </Animated.View>
              )}
            </View>
            <Text style={s.moduleSubtitle}>
              {module.presences} présences · {module.absences} absences
            </Text>
          </View>
          <View style={[s.rateBubble, {
            backgroundColor: module.taux >= THRESHOLD ? GREEN_LIGHT : RED_LIGHT,
          }]}>
            <Text style={[s.rateText, { color: barColor }]}>{module.taux.toFixed(0)}%</Text>
          </View>
        </View>

        {/* Animated progress bar */}
        <View style={s.progressTrack}>
          <Animated.View style={[s.progressFill, {
            width: progressAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
            backgroundColor: barColor,
          }]} />
          <View style={s.thresholdMark} />
        </View>
        <View style={s.progressLabels}>
          <Text style={s.progressLabelText}>0%</Text>
          <Text style={[s.progressLabelText, { color: AMBER, fontWeight: '700' }]}>67%</Text>
          <Text style={s.progressLabelText}>100%</Text>
        </View>

        {/* Footer */}
        <View style={s.cardFooter}>
          <View style={s.seancesBadge}>
            <Ionicons name="calendar-outline" size={12} color="#6B7280" />
            <Text style={s.seancesText}>{module.totalSeances} séances</Text>
          </View>
          <View style={s.viewBtn}>
            <Text style={s.viewBtnText}>Voir les séances</Text>
            <Ionicons name="chevron-forward" size={14} color={NAVY} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )
}

// ─── Modules screen ───────────────────────────────────────────────────────────

export default function ModulesScreen() {
  const navigation = useNavigation<Nav>()
  const user       = useAuthStore((s) => s.user)
  const isDemo     = user?.id?.startsWith('demo-') ?? false

  const { data, isLoading, isError, refetch } = useQuery<StudentHistory[]>({
    queryKey: ['history', user?.id],
    queryFn: () => isDemo ? Promise.resolve(MOCK_HISTORY) : attendancesApi.myHistory(user!.id),
    enabled: !!user,
  })

  const modules    = data ?? []
  const alertCount = modules.filter((m) => m.alertActive || m.taux < THRESHOLD).length

  // Header entrance
  const headerAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 12 }).start()
  }, [])

  const handlePress = (module: StudentHistory) => {
    navigation.navigate('ModuleDetail', { moduleId: module.moduleId, moduleNom: module.moduleNom })
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NAVY }} edges={['top']}>
      {/* Header */}
      <Animated.View style={[s.header, {
        opacity: headerAnim,
        transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
      }]}>
        <View style={s.decoCircle} pointerEvents="none" />
        <Text style={s.headerTitle}>Mes Modules</Text>
        <View style={s.headerMeta}>
          <Text style={s.headerSub}>{modules.length} module{modules.length !== 1 ? 's' : ''} inscrits</Text>
          {alertCount > 0 && (
            <View style={s.alertChip}>
              <Ionicons name="warning" size={11} color={RED} />
              <Text style={s.alertChipText}> {alertCount} alerte{alertCount > 1 ? 's' : ''}</Text>
            </View>
          )}
        </View>
      </Animated.View>

      {/* Loading */}
      {isLoading && (
        <View style={s.centered}>
          <ActivityIndicator size="large" color={NAVY} />
          <Text style={s.loadingText}>Chargement des modules…</Text>
        </View>
      )}

      {/* Error */}
      {isError && (
        <View style={s.centered}>
          <Ionicons name="cloud-offline-outline" size={48} color="#D1D5DB" />
          <Text style={s.errorTitle}>Données non disponibles</Text>
          <TouchableOpacity onPress={() => refetch()} style={s.retryBtn}>
            <Text style={s.retryText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Module list */}
      {!isLoading && !isError && (
        <FlatList
          data={modules}
          keyExtractor={(m) => m.moduleId}
          style={{ flex: 1, backgroundColor: '#F1F5F9' }}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={s.centered}>
              <Ionicons name="layers-outline" size={48} color="#D1D5DB" />
              <Text style={s.errorTitle}>Aucun module</Text>
              <Text style={s.errorSub}>Vos modules inscrits apparaîtront ici.</Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <ModuleCard module={item} index={index} onPress={() => handlePress(item)} />
          )}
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
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  headerMeta:  { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  headerSub:   { fontSize: 13, color: 'rgba(255,255,255,0.55)' },
  alertChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: RED_LIGHT, borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  alertChipText: { fontSize: 11, fontWeight: '700', color: RED },

  // Card
  card: {
    backgroundColor: '#fff', borderRadius: 18, padding: 16,
    borderWidth: 1.5, borderColor: '#e5e7eb',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } },
      android: { elevation: 3 },
    }),
  },
  cardAlert: { borderColor: '#fca5a5', backgroundColor: '#fff9f9' },

  cardTop:    { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  moduleIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  nameLine:   { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 6, marginBottom: 4 },
  moduleName: { fontSize: 14, fontWeight: '700', color: '#1f2937', flex: 1 },
  moduleSubtitle: { fontSize: 12, color: '#9CA3AF' },

  alertBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: RED_LIGHT, borderRadius: 6,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  alertBadgeText: { fontSize: 10, fontWeight: '700', color: RED },

  rateBubble: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  rateText:   { fontSize: 14, fontWeight: '800' },

  // Progress
  progressTrack: {
    height: 8, backgroundColor: '#f3f4f6', borderRadius: 4,
    overflow: 'hidden', marginBottom: 3,
  },
  progressFill:      { height: '100%', borderRadius: 4 },
  thresholdMark:     { position: 'absolute', left: '67%' as any, top: 0, bottom: 0, width: 2, backgroundColor: AMBER },
  progressLabels:    { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  progressLabelText: { fontSize: 9, color: '#9ca3af' },

  // Footer
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  seancesBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seancesText:  { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  viewBtn:      { flexDirection: 'row', alignItems: 'center', gap: 2 },
  viewBtnText:  { fontSize: 12, fontWeight: '700', color: NAVY },

  // States
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 10 },
  loadingText: { fontSize: 13, color: '#9CA3AF', marginTop: 8 },
  errorTitle:  { fontSize: 16, fontWeight: '700', color: '#374151' },
  errorSub:    { fontSize: 13, color: '#9CA3AF', textAlign: 'center' },
  retryBtn:    { backgroundColor: NAVY, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10, marginTop: 8 },
  retryText:   { color: '#fff', fontWeight: '600', fontSize: 13 },
})
