import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/auth.store'
import { storage } from '@/utils/storage'

// ─── Données de démo — à retirer quand le backend sera disponible ─────────────
const DEMO_STUDENT = {
  user: {
    id: 'demo-etu-1',
    nom: 'Ouedraogo',
    prenom: 'Sayouba',
    email: 'sayouba@etu.fst.ac.ma',
    role: 'ETUDIANT' as const,
    actif: true,
    cne: 'R123458',
    filiere: { id: 'demo-fil-1', code: 'IRISI 2', nom: 'Ingénierie Réseaux et Informatique' },
    biometricEnrolled: false,
  },
  tokens: {
    accessToken: 'demo-access-token',
    refreshToken: 'demo-refresh-token',
    expiresIn: 3600,
  },
}
// ─────────────────────────────────────────────────────────────────────────────

export default function LoginScreen() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async () => {
    setError(null)
    setLoading(true)
    try {
      // Connexion réelle — fonctionnera quand le backend sera disponible
      const data = await authApi.login(email.trim(), password)
      await storage.saveTokens(data.tokens)
      setAuth(data.user, data.tokens)
    } catch {
      setError('Email ou mot de passe incorrect')
    } finally {
      setLoading(false)
    }
  }

  // ─── Connexion démo — à retirer quand le backend sera disponible ────────────
  const handleDemoLogin = async () => {
    // Sauvegarde les tokens de démo dans SecureStore (même flow que la vraie connexion)
    await storage.saveTokens(DEMO_STUDENT.tokens)
    setAuth(DEMO_STUDENT.user as Parameters<typeof setAuth>[0], DEMO_STUDENT.tokens)
  }
  // ───────────────────────────────────────────────────────────────────────────

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.container}>
      <View style={s.card}>
        <Text style={s.title}>SmartAttend</Text>
        <Text style={s.subtitle}>FST Marrakech</Text>

        <TextInput
          style={s.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor="#9CA3AF"
        />
        <TextInput
          style={s.input}
          placeholder="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholderTextColor="#9CA3AF"
        />

        {error && <Text style={s.error}>{error}</Text>}

        <TouchableOpacity style={s.button} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={s.buttonText}>Se connecter</Text>
          )}
        </TouchableOpacity>

        {/* ─── Mode Démo — à retirer quand le backend sera disponible ─── */}
        <View style={s.demoDivider}>
          <View style={s.demoDividerLine} />
          <Text style={s.demoDividerText}>ACCÈS RAPIDE — DÉMO</Text>
          <View style={s.demoDividerLine} />
        </View>

        <TouchableOpacity style={s.demoButton} onPress={handleDemoLogin}>
          <Text style={s.demoButtonText}>🎓  Connexion Étudiant (Démo)</Text>
        </TouchableOpacity>

        <Text style={s.demoNote}>
          Simule la connexion sans backend. À retirer en production.
        </Text>
        {/* ─────────────────────────────────────────────────────────────── */}
      </View>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  title: { fontSize: 24, fontWeight: '700', color: '#0054A6', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#6B7280', marginBottom: 24 },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#111827', marginBottom: 12 },
  button: { backgroundColor: '#0054A6', borderRadius: 8, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  error: { color: '#DC2626', fontSize: 13, marginBottom: 8, textAlign: 'center' },

  // Styles démo — à retirer quand le backend sera disponible
  demoDivider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 8 },
  demoDividerLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  demoDividerText: { fontSize: 10, color: '#9CA3AF', fontWeight: '600', letterSpacing: 0.5 },
  demoButton: {
    backgroundColor: '#065f46',
    borderRadius: 8, paddingVertical: 14,
    alignItems: 'center',
  },
  demoButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  demoNote: { fontSize: 10, color: '#9CA3AF', textAlign: 'center', marginTop: 8 },
})
