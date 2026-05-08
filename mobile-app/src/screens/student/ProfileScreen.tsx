import { useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Platform, Animated } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/store/auth.store'
import { authApi } from '@/api/auth'
import { storage } from '@/utils/storage'
import type { Student } from '@/types'

const NAVY = '#0B1F4B'
const GOLD = '#C8960C'

type IoniconName = React.ComponentProps<typeof Ionicons>['name']

// ─── Info row with stagger animation ─────────────────────────────────────────

function InfoRow({ label, value, icon, last, delay }: {
  label: string; value: string; icon: IoniconName; last?: boolean; delay: number
}) {
  const anim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay, useNativeDriver: true, tension: 65, friction: 12 }).start()
  }, [])

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
    }}>
      <View style={[s.row, last && { borderBottomWidth: 0 }]}>
        <View style={s.rowLeft}>
          <Ionicons name={icon} size={16} color="#9CA3AF" style={{ marginRight: 10 }} />
          <Text style={s.rowLabel}>{label}</Text>
        </View>
        <Text style={s.rowValue} numberOfLines={1}>{value}</Text>
      </View>
    </Animated.View>
  )
}

// ─── Profile screen ───────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const { user, refreshToken, logout } = useAuthStore()
  const student = user as Student | null

  const handleLogout = async () => {
    if (refreshToken) await authApi.logout(refreshToken).catch(() => null)
    await storage.clearTokens()
    logout()
  }

  const initials = user
    ? `${user.prenom?.charAt(0) ?? ''}${user.nom?.charAt(0) ?? ''}`.toUpperCase()
    : '?'

  // Header entrance
  const headerAnim = useRef(new Animated.Value(0)).current
  const avatarAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.sequence([
      Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 12 }),
      Animated.spring(avatarAnim, { toValue: 1, useNativeDriver: true, tension: 55, friction: 8 }),
    ]).start()
  }, [])

  // Section + button entrance
  const sectionAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(sectionAnim, { toValue: 1, duration: 400, delay: 400, useNativeDriver: true }).start()
  }, [])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NAVY }} edges={['top']}>
      {/* Header */}
      <Animated.View style={[s.header, {
        opacity: headerAnim,
        transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
      }]}>
        <View style={s.decoCircle} pointerEvents="none" />

        <Animated.View style={[s.avatar, {
          transform: [{ scale: avatarAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
          opacity: avatarAnim,
        }]}>
          <Text style={s.avatarText}>{initials}</Text>
        </Animated.View>

        <Text style={s.name}>{user?.prenom} {user?.nom}</Text>
        <Text style={s.email}>{user?.email}</Text>

        {student?.filiere && (
          <View style={s.filiereBadge}>
            <Ionicons name="school-outline" size={12} color={GOLD} />
            <Text style={s.filiereText}> {student.filiere.code}</Text>
          </View>
        )}
      </Animated.View>

      {/* Content */}
      <Animated.View style={[s.content, { opacity: sectionAnim }]}>
        <Text style={s.sectionLabel}>Informations</Text>
        <View style={s.sectionCard}>
          <InfoRow label="CNE"       value={student?.cne ?? '—'}                                              icon="id-card-outline"       delay={450} />
          <InfoRow label="Filière"   value={student?.filiere?.nom ?? '—'}                                     icon="book-outline"          delay={530} />
          <InfoRow label="Rôle"      value={user?.role ?? '—'}                                                icon="person-outline"        delay={610} />
          <InfoRow label="Biométrie" value={student?.biometricEnrolled ? 'Enregistrée ✓' : 'Non enregistrée'} icon="finger-print-outline"  delay={690} last />
        </View>

        <TouchableOpacity style={s.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={18} color="#DC2626" style={{ marginRight: 8 }} />
          <Text style={s.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  header: {
    backgroundColor: NAVY,
    alignItems: 'center', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32,
    overflow: 'hidden',
  },
  decoCircle: {
    position: 'absolute', width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(200,150,12,0.07)', right: -60, top: -60,
  },
  avatar: {
    width: 80, height: 80, borderRadius: 26,
    backgroundColor: 'rgba(200,150,12,0.2)',
    borderWidth: 2.5, borderColor: GOLD,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  avatarText:   { fontSize: 28, fontWeight: '800', color: '#fff' },
  name:         { fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  email:        { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  filiereBadge: {
    marginTop: 12, flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(200,150,12,0.18)',
    borderWidth: 1, borderColor: 'rgba(200,150,12,0.4)',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
  },
  filiereText: { fontSize: 12, fontWeight: '700', color: GOLD },

  content:      { flex: 1, backgroundColor: '#F1F5F9', padding: 20 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: '#6B7280', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 10 },
  sectionCard:  {
    backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', marginBottom: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 2 },
    }),
  },

  row:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  rowLeft:  { flexDirection: 'row', alignItems: 'center' },
  rowLabel: { fontSize: 14, color: '#6B7280' },
  rowValue: { fontSize: 14, fontWeight: '600', color: '#111827', maxWidth: '55%', textAlign: 'right' },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FEE2E2', borderRadius: 16, padding: 16,
    ...Platform.select({
      ios: { shadowColor: '#DC2626', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 1 },
    }),
  },
  logoutText: { color: '#DC2626', fontWeight: '700', fontSize: 15 },
})
