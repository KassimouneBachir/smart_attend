import { useRef, useEffect } from 'react'
import { View, Text, FlatList, StyleSheet, Platform, Animated } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/store/auth.store'
import { MOCK_HISTORY } from '@/data/mock'

const NAVY        = '#0B1F4B'
const RED         = '#E11D48'
const RED_LIGHT   = '#fee2e2'
const AMBER       = '#D97706'
const AMBER_LIGHT = '#fef3c7'
const THRESHOLD   = 67

type IoniconName = React.ComponentProps<typeof Ionicons>['name']

// ─── Alert card with entrance animation ───────────────────────────────────────

function AlertCard({ item, index }: { item: typeof MOCK_HISTORY[0]; index: number }) {
  const anim     = useRef(new Animated.Value(0)).current
  const pulseAnim = useRef(new Animated.Value(1)).current
  const isCritical = item.taux < 50

  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1, delay: index * 80,
      useNativeDriver: true, tension: 65, friction: 11,
    }).start()
  }, [])

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 800, useNativeDriver: true }),
      ])
    )
    if (isCritical) loop.start()
    return () => loop.stop()
  }, [isCritical])

  const color = isCritical ? RED   : AMBER
  const bg    = isCritical ? RED_LIGHT : AMBER_LIGHT
  const icon: IoniconName = isCritical ? 'close-circle' : 'warning'

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
      marginBottom: 12,
    }}>
      <View style={s.card}>
        <Animated.View style={[s.iconWrap, { backgroundColor: bg }, { transform: [{ scale: pulseAnim }] }]}>
          <Ionicons name={icon} size={22} color={color} />
        </Animated.View>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle} numberOfLines={2}>{item.moduleNom}</Text>
          <Text style={s.cardDesc}>
            Taux actuel :{' '}
            <Text style={{ color, fontWeight: '700' }}>{item.taux.toFixed(0)}%</Text>
            {' '}· Seuil requis : 67%
          </Text>
          <View style={[s.cardTag, { backgroundColor: bg }]}>
            <Text style={[s.cardTagText, { color }]}>
              {isCritical ? 'Critique — Validation en danger' : 'Attention — Proche du seuil'}
            </Text>
          </View>
        </View>
      </View>
    </Animated.View>
  )
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function NotificationsScreen() {
  const user   = useAuthStore((s) => s.user)
  const isDemo = user?.id?.startsWith('demo-') ?? false

  const alerts = isDemo
    ? MOCK_HISTORY.filter((m) => m.alertActive || m.taux < THRESHOLD)
    : []

  const headerAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 12 }).start()
  }, [])

  const emptyAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (alerts.length > 0) return
    Animated.spring(emptyAnim, { toValue: 1, delay: 300, useNativeDriver: true, tension: 55, friction: 12 }).start()
  }, [])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NAVY }} edges={['top']}>
      {/* Header */}
      <Animated.View style={[s.header, {
        opacity: headerAnim,
        transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
      }]}>
        <View style={s.decoCircle} pointerEvents="none" />
        <Text style={s.headerTitle}>Alertes</Text>
        <Text style={s.headerSub}>
          {alerts.length > 0
            ? `${alerts.length} alerte${alerts.length > 1 ? 's' : ''} active${alerts.length > 1 ? 's' : ''}`
            : 'Aucune alerte en cours'}
        </Text>
      </Animated.View>

      {alerts.length === 0 ? (
        <Animated.View style={[s.emptyState, {
          opacity: emptyAnim,
          transform: [{ scale: emptyAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
        }]}>
          <View style={s.emptyIconWrap}>
            <Ionicons name="shield-checkmark" size={44} color={NAVY} />
          </View>
          <Text style={s.emptyTitle}>Tout va bien !</Text>
          <Text style={s.emptySub}>
            Votre taux de présence est satisfaisant{'\n'}dans tous vos modules.
          </Text>
        </Animated.View>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item.moduleId}
          style={{ flex: 1, backgroundColor: '#F1F5F9' }}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => <AlertCard item={item} index={index} />}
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
    position: 'absolute', width: 150, height: 150, borderRadius: 75,
    backgroundColor: 'rgba(200,150,12,0.07)', right: -45, top: -55,
  },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  headerSub:   { fontSize: 13, color: 'rgba(255,255,255,0.55)', marginTop: 4 },

  emptyState: {
    flex: 1, backgroundColor: '#F1F5F9',
    alignItems: 'center', justifyContent: 'center', padding: 40,
  },
  emptyIconWrap: {
    width: 90, height: 90, borderRadius: 30,
    backgroundColor: '#e8edf5',
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#1f2937', marginBottom: 8 },
  emptySub:   { fontSize: 14, color: '#9CA3AF', textAlign: 'center', lineHeight: 22 },

  card: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
      android: { elevation: 3 },
    }),
  },
  iconWrap:    { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle:   { fontSize: 14, fontWeight: '700', color: '#1f2937', marginBottom: 5 },
  cardDesc:    { fontSize: 12, color: '#6B7280', marginBottom: 8 },
  cardTag:     { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  cardTagText: { fontSize: 11, fontWeight: '700' },
})
