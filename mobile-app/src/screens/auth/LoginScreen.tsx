import { useState, useRef, useEffect } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, Animated,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/auth.store'
import { storage } from '@/utils/storage'

const NAVY = '#0B1F4B'

const DEMO_STUDENT = {
  user: {
    id: 'demo-etu-1',
    nom: 'Ouedraogo', prenom: 'Sayouba',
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

const DEMO_TEACHER = {
  user: {
    id: 'demo-ens-1',
    nom: 'Benali', prenom: 'Ahmed',
    email: 'a.benali@fst.ac.ma',
    role: 'ENSEIGNANT' as const,
    actif: true,
  },
  tokens: {
    accessToken: 'demo-teacher-token',
    refreshToken: 'demo-teacher-refresh',
    expiresIn: 3600,
  },
}

export default function LoginScreen() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState<string | null>(null)

  const handleLogin = async () => {
    setError(null)
    setLoading(true)
    try {
      const data = await authApi.login(email.trim(), password)
      await storage.saveTokens(data.tokens)
      setAuth(data.user, data.tokens)
    } catch {
      setError('Email ou mot de passe incorrect')
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async () => {
    await storage.saveTokens(DEMO_STUDENT.tokens)
    setAuth(DEMO_STUDENT.user as Parameters<typeof setAuth>[0], DEMO_STUDENT.tokens)
  }

  const handleTeacherDemo = async () => {
    await storage.saveTokens(DEMO_TEACHER.tokens)
    setAuth(DEMO_TEACHER.user as Parameters<typeof setAuth>[0], DEMO_TEACHER.tokens)
  }

  // Entrance animations
  const logoAnim = useRef(new Animated.Value(0)).current
  const cardAnim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.sequence([
      Animated.spring(logoAnim, { toValue: 1, useNativeDriver: true, tension: 55, friction: 10 }),
      Animated.spring(cardAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 12 }),
    ]).start()
  }, [])

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.kav}>
        {/* Logo area */}
        <Animated.View style={[s.logoArea, {
          opacity: logoAnim,
          transform: [{ scale: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }],
        }]}>
          <View style={s.logoIcon}>
            <Ionicons name="school" size={32} color="#fff" />
          </View>
          <Text style={s.appTitle}>SmartAttend</Text>
          <Text style={s.appSub}>FST Marrakech</Text>
        </Animated.View>

        {/* Card */}
        <Animated.View style={[s.card, {
          opacity: cardAnim,
          transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }],
        }]}>
          <Text style={s.cardTitle}>Connexion</Text>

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
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.buttonText}>Se connecter</Text>
            }
          </TouchableOpacity>

          <View style={s.divider}>
            <View style={s.dividerLine} />
            <Text style={s.dividerText}>DÉMO</Text>
            <View style={s.dividerLine} />
          </View>

          <TouchableOpacity style={s.demoBtn} onPress={handleDemoLogin}>
            <Ionicons name="school-outline" size={16} color={NAVY} style={{ marginRight: 6 }} />
            <Text style={s.demoBtnText}>Connexion Étudiant (Démo)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.demoBtn, s.demoBtnTeacher]} onPress={handleTeacherDemo}>
            <Ionicons name="videocam-outline" size={16} color={NAVY} style={{ marginRight: 6 }} />
            <Text style={s.demoBtnText}>Connexion Enseignant (Démo)</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  kav:  { flex: 1, justifyContent: 'center', padding: 24 },

  logoArea: { alignItems: 'center', marginBottom: 32 },
  logoIcon: {
    width: 72, height: 72, borderRadius: 22,
    backgroundColor: NAVY, alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
    ...Platform.select({
      ios: { shadowColor: NAVY, shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 8 },
    }),
  },
  appTitle: { fontSize: 26, fontWeight: '800', color: NAVY, letterSpacing: -0.5 },
  appSub:   { fontSize: 13, color: '#6B7280', marginTop: 2 },

  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 4 },
    }),
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: NAVY, marginBottom: 20 },

  input: {
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: '#111827', marginBottom: 12,
    backgroundColor: '#FAFAFA',
  },

  error: { color: '#DC2626', fontSize: 13, marginBottom: 8, textAlign: 'center' },

  button: {
    backgroundColor: NAVY, borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', marginTop: 4,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 8 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { fontSize: 10, color: '#9CA3AF', fontWeight: '600', letterSpacing: 0.5 },

  demoBtn: {
    borderWidth: 1.5, borderColor: NAVY, borderRadius: 12,
    paddingVertical: 13, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
  },
  demoBtnTeacher: { marginTop: 10 },
  demoBtnText: { color: NAVY, fontWeight: '600', fontSize: 14 },
})
