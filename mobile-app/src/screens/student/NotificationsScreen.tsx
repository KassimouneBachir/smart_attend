import { View, Text, StyleSheet } from 'react-native'

export default function NotificationsScreen() {
  return (
    <View style={s.container}>
      <Text style={s.title}>Alertes d'absences</Text>
      <Text style={s.empty}>Aucune alerte pour le moment.</Text>
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', paddingTop: 56 },
  title: { fontSize: 20, fontWeight: '700', color: '#111827', marginHorizontal: 16, marginBottom: 16 },
  empty: { color: '#9CA3AF', textAlign: 'center', marginTop: 40 },
})
