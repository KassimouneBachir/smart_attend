import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/store/auth.store'
import { authApi } from '@/api/auth'
import { storage } from '@/utils/storage'
import type { Student } from '@/types'

const NAVY = '#0B1F4B'
const GOLD = '#C8960C'

type IoniconsName = React.ComponentProps<typeof Ionicons>['name']

function InfoRow({ label, value, icon, last }: { label: string; value: string; icon: IoniconsName; last?: boolean }) {
  return (
    <View style={[s.row, last && { borderBottomWidth: 0 }]}>
      <View style={s.rowLeft}>
        <Ionicons name={icon} size={16} color="#9CA3AF" style={{ marginRight: 10 }} />
        <Text style={s.rowLabel}>{label}</Text>
      </View>
      <Text style={s.rowValue} numberOfLines={1}>{value}</Text>
    </View>
  )
}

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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NAVY }} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{initials}</Text>
        </View>
        <Text style={s.name}>{user?.prenom} {user?.nom}</Text>
        <Text style={s.email}>{user?.email}</Text>
        {student?.filiere && (
          <View style={s.filiereBadge}>
            <Text style={s.filiereText}>{student.filiere.code}</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={s.content}>
        <Text style={s.sectionLabel}>Informations</Text>
        <View style={s.sectionCard}>
          <InfoRow label="CNE"      value={student?.cne ?? '—'}                                   icon="id-card-outline"      />
          <InfoRow label="Filière"  value={student?.filiere?.nom ?? '—'}                           icon="book-outline"         />
          <InfoRow label="Rôle"     value={user?.role ?? '—'}                                      icon="person-outline"       />
          <InfoRow label="Biométrie" value={student?.biometricEnrolled ? 'Enregistrée ✓' : 'Non enregistrée'} icon="finger-print-outline" last />
        </View>

        <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color="#DC2626" style={{ marginRight: 8 }} />
          <Text style={s.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  header: {
    backgroundColor: NAVY,
    alignItems: 'center', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32,
  },
  avatar: {
    width: 76, height: 76, borderRadius: 24,
    backgroundColor: 'rgba(200,150,12,0.2)',
    borderWidth: 2, borderColor: GOLD,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  avatarText:   { fontSize: 26, fontWeight: '800', color: '#fff' },
  name:         { fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  email:        { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  filiereBadge: {
    marginTop: 10, backgroundColor: 'rgba(200,150,12,0.18)',
    borderWidth: 1, borderColor: 'rgba(200,150,12,0.4)',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5,
  },
  filiereText: { fontSize: 12, fontWeight: '600', color: GOLD },

  content:      { flex: 1, backgroundColor: '#F1F5F9', padding: 20 },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: '#6B7280', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10 },
  sectionCard:  {
    backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden', marginBottom: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 2 },
    }),
  },

  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  rowLeft:  { flexDirection: 'row', alignItems: 'center' },
  rowLabel: { fontSize: 14, color: '#6B7280' },
  rowValue: { fontSize: 14, fontWeight: '600', color: '#111827', maxWidth: '55%', textAlign: 'right' },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FEE2E2', borderRadius: 14, padding: 16,
  },
  logoutText: { color: '#DC2626', fontWeight: '700', fontSize: 15 },
})
