import { View, Text, FlatList, StyleSheet, Platform } from 'react-native'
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

type IoniconsName = React.ComponentProps<typeof Ionicons>['name']

export default function NotificationsScreen() {
  const user   = useAuthStore((s) => s.user)
  const isDemo = user?.id?.startsWith('demo-') ?? false

  const alerts = isDemo
    ? MOCK_HISTORY.filter((m) => m.alertActive || m.taux < THRESHOLD)
    : []

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NAVY }} edges={['top']}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Alertes</Text>
        <Text style={s.headerSub}>
          {alerts.length > 0
            ? `${alerts.length} alerte${alerts.length > 1 ? 's' : ''} active${alerts.length > 1 ? 's' : ''}`
            : 'Aucune alerte'}
        </Text>
      </View>

      {alerts.length === 0 ? (
        <View style={s.emptyState}>
          <View style={s.emptyIconWrap}>
            <Ionicons name="shield-checkmark-outline" size={48} color={NAVY} />
          </View>
          <Text style={s.emptyTitle}>Tout va bien !</Text>
          <Text style={s.emptySub}>
            Votre taux de présence est satisfaisant{'\n'}dans tous vos modules.
          </Text>
        </View>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item.moduleId}
          style={{ flex: 1, backgroundColor: '#F1F5F9' }}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          renderItem={({ item }) => {
            const isCritical = item.taux < 50
            const color      = isCritical ? RED   : AMBER
            const bg         = isCritical ? RED_LIGHT : AMBER_LIGHT
            const icon: IoniconsName = isCritical ? 'close-circle' : 'warning'
            return (
              <View style={s.card}>
                <View style={[s.iconWrap, { backgroundColor: bg }]}>
                  <Ionicons name={icon} size={22} color={color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle} numberOfLines={1}>{item.moduleNom}</Text>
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
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  headerSub:   { fontSize: 13, color: 'rgba(255,255,255,0.55)', marginTop: 2 },

  emptyState: {
    flex: 1, backgroundColor: '#F1F5F9',
    alignItems: 'center', justifyContent: 'center', padding: 40,
  },
  emptyIconWrap: {
    width: 88, height: 88, borderRadius: 28,
    backgroundColor: '#e8edf5',
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#1f2937', marginBottom: 8 },
  emptySub:   { fontSize: 14, color: '#9CA3AF', textAlign: 'center', lineHeight: 22 },

  card: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 2 },
    }),
  },
  iconWrap:   { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle:  { fontSize: 14, fontWeight: '700', color: '#1f2937', marginBottom: 4 },
  cardDesc:   { fontSize: 12, color: '#6B7280', marginBottom: 8 },
  cardTag:    { alignSelf: 'flex-start', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  cardTagText:{ fontSize: 11, fontWeight: '600' },
})
