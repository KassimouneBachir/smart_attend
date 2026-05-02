import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useAuthStore } from '@/store/auth.store'
import { authApi } from '@/api/auth'
import { storage } from '@/utils/storage'

export default function ProfileScreen() {
  const { user, refreshToken, logout } = useAuthStore()

  const handleLogout = async () => {
    if (refreshToken) await authApi.logout(refreshToken).catch(() => null)
    await storage.clearTokens()
    logout()
  }

  return (
    <View style={s.container}>
      <View style={s.header}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}</Text>
        </View>
        <Text style={s.name}>{user?.prenom} {user?.nom}</Text>
        <Text style={s.email}>{user?.email}</Text>
      </View>

      <View style={s.section}>
        <Row label="CNE" value={(user as any)?.cne ?? '—'} />
        <Row label="Rôle" value={user?.role ?? '—'} />
        <Row label="Enrôlement biométrique" value={(user as any)?.biometricEnrolled ? 'Actif ✓' : 'Non enregistré'} />
      </View>

      <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
        <Text style={s.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.row}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { backgroundColor: '#0054A6', alignItems: 'center', paddingTop: 56, paddingBottom: 32 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#BFDBFE', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 24, fontWeight: '700', color: '#0054A6' },
  name: { fontSize: 20, fontWeight: '700', color: '#fff' },
  email: { fontSize: 13, color: '#93C5FD', marginTop: 2 },
  section: { backgroundColor: '#fff', marginTop: 16, marginHorizontal: 16, borderRadius: 12, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  rowLabel: { fontSize: 14, color: '#6B7280' },
  rowValue: { fontSize: 14, fontWeight: '500', color: '#111827' },
  logoutBtn: { margin: 16, marginTop: 24, backgroundColor: '#FEE2E2', borderRadius: 10, padding: 14, alignItems: 'center' },
  logoutText: { color: '#DC2626', fontWeight: '600', fontSize: 15 },
})
