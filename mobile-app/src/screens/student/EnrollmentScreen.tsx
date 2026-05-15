import { useRef, useEffect, useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  Platform, Animated, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/store/auth.store'

const NAVY  = '#0B1F4B'
const DARK  = '#071530'
const GOLD  = '#C8960C'
const GOLD_DIM = 'rgba(200,150,12,0.18)'

type EnrollState = 'prompt' | 'camera' | 'processing' | 'success'

// ─── Pulsing fingerprint icon ─────────────────────────────────────────────────

function PulseFingerprint() {
  const pulse = useRef(new Animated.Value(1)).current
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.18, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,    duration: 800, useNativeDriver: true }),
      ])
    ).start()
  }, [])

  return (
    <Animated.View style={{ transform: [{ scale: pulse }] }}>
      <Ionicons name="finger-print" size={72} color={GOLD} />
    </Animated.View>
  )
}

// ─── Scanning ring animation ──────────────────────────────────────────────────

function ScanRing() {
  const ring1 = useRef(new Animated.Value(0)).current
  const ring2 = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const animate = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(val, { toValue: 1, duration: 1400, useNativeDriver: true }),
          ]),
          Animated.timing(val, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start()

    animate(ring1, 0)
    animate(ring2, 700)
  }, [])

  const ringStyle = (val: Animated.Value) => ({
    position: 'absolute' as const,
    width: 140, height: 140, borderRadius: 70,
    borderWidth: 2, borderColor: GOLD,
    opacity: val.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.7, 0.3, 0] }),
    transform: [{ scale: val.interpolate({ inputRange: [0, 1], outputRange: [1, 2] }) }],
  })

  return (
    <View style={s.ringContainer}>
      <Animated.View style={ringStyle(ring1)} />
      <Animated.View style={ringStyle(ring2)} />
      <Ionicons name="finger-print" size={72} color={GOLD} />
    </View>
  )
}

// ─── Success checkmark ────────────────────────────────────────────────────────

function SuccessCheck() {
  const scale = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(scale, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }).start()
  }, [])
  return (
    <Animated.View style={[s.successCircle, { transform: [{ scale }] }]}>
      <Ionicons name="checkmark" size={48} color="#fff" />
    </Animated.View>
  )
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function EnrollmentScreen() {
  const markEnrolled = useAuthStore((s) => s.markEnrolled)
  const user         = useAuthStore((s) => s.user)
  const [phase, setPhase] = useState<EnrollState>('prompt')

  // Entrance animations
  const titleAnim  = useRef(new Animated.Value(0)).current
  const iconAnim   = useRef(new Animated.Value(0)).current
  const btnAnim    = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.sequence([
      Animated.spring(iconAnim,  { toValue: 1, tension: 55, friction: 10, useNativeDriver: true }),
      Animated.spring(titleAnim, { toValue: 1, tension: 60, friction: 12, useNativeDriver: true }),
      Animated.spring(btnAnim,   { toValue: 1, tension: 60, friction: 12, useNativeDriver: true }),
    ]).start()
  }, [])

  const handleEnroll = () => {
    setPhase('camera')
    setTimeout(() => {
      setPhase('processing')
      setTimeout(() => {
        setPhase('success')
        setTimeout(() => markEnrolled(), 1600)
      }, 2400)
    }, 1200)
  }

  const handleDemo = () => {
    setPhase('processing')
    setTimeout(() => {
      setPhase('success')
      setTimeout(() => markEnrolled(), 1400)
    }, 1600)
  }

  // ── Success state ────────────────────────────────────────────────────────────
  if (phase === 'success') {
    return (
      <SafeAreaView style={s.darkSafe}>
        <View style={s.centeredFull}>
          <SuccessCheck />
          <Text style={s.successTitle}>Enrôlement réussi !</Text>
          <Text style={s.successSub}>Votre biométrie a été enregistrée avec succès.</Text>
        </View>
      </SafeAreaView>
    )
  }

  // ── Processing state ─────────────────────────────────────────────────────────
  if (phase === 'processing') {
    return (
      <SafeAreaView style={s.darkSafe}>
        <View style={s.centeredFull}>
          <ScanRing />
          <Text style={s.scanningTitle}>Traitement en cours…</Text>
          <Text style={s.scanningSub}>Analyse biométrique de votre empreinte</Text>
          <ActivityIndicator color={GOLD} style={{ marginTop: 24 }} size="large" />
        </View>
      </SafeAreaView>
    )
  }

  // ── Camera state ─────────────────────────────────────────────────────────────
  if (phase === 'camera') {
    return (
      <SafeAreaView style={s.darkSafe}>
        <View style={s.centeredFull}>
          <ScanRing />
          <Text style={s.scanningTitle}>Placez votre doigt</Text>
          <Text style={s.scanningSub}>Maintenez votre doigt immobile sur le capteur</Text>
        </View>
      </SafeAreaView>
    )
  }

  // ── Prompt state ─────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.safe}>
      {/* Decorative top band */}
      <View style={s.topBand}>
        <View style={s.decoCircleL} pointerEvents="none" />
        <View style={s.decoCircleR} pointerEvents="none" />
        <Text style={s.greeting}>
          Bienvenue, {user?.prenom ?? 'Étudiant'} 👋
        </Text>
      </View>

      <View style={s.body}>
        {/* Icon */}
        <Animated.View style={[s.iconWrap, {
          opacity: iconAnim,
          transform: [{ scale: iconAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
        }]}>
          <PulseFingerprint />
        </Animated.View>

        {/* Text block */}
        <Animated.View style={[s.textBlock, {
          opacity: titleAnim,
          transform: [{ translateY: titleAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
        }]}>
          <Text style={s.headline}>Enrôlement biométrique requis</Text>
          <Text style={s.subline}>
            Pour accéder à l'application, vous devez d'abord enregistrer votre empreinte
            biométrique. Cette étape n'est faite qu'une seule fois.
          </Text>
        </Animated.View>

        {/* Steps */}
        <Animated.View style={[s.stepsCard, {
          opacity: btnAnim,
          transform: [{ translateY: btnAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        }]}>
          {[
            { icon: 'finger-print-outline' as const, label: 'Posez votre doigt sur le capteur' },
            { icon: 'scan-outline'         as const, label: 'Restez immobile pendant le scan' },
            { icon: 'checkmark-circle-outline' as const, label: 'Confirmation automatique' },
          ].map((step, i) => (
            <View key={i} style={[s.step, i === 2 && { borderBottomWidth: 0 }]}>
              <View style={s.stepNum}><Text style={s.stepNumText}>{i + 1}</Text></View>
              <Ionicons name={step.icon} size={18} color={NAVY} style={{ marginRight: 10 }} />
              <Text style={s.stepText}>{step.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Main CTA */}
        <Animated.View style={{ opacity: btnAnim, width: '100%' }}>
          <TouchableOpacity style={s.enrollBtn} onPress={handleEnroll} activeOpacity={0.88}>
            <Ionicons name="finger-print" size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={s.enrollBtnText}>S'enroller</Text>
          </TouchableOpacity>

          {/* Demo bypass */}
          <View style={s.divider}>
            <View style={s.divLine} />
            <Text style={s.divLabel}>DÉMO</Text>
            <View style={s.divLine} />
          </View>

          <TouchableOpacity style={s.demoBtn} onPress={handleDemo} activeOpacity={0.88}>
            <Ionicons name="flash-outline" size={16} color={NAVY} style={{ marginRight: 6 }} />
            <Text style={s.demoBtnText}>Ignorer (mode démo)</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: '#F1F5F9' },
  darkSafe:{ flex: 1, backgroundColor: DARK },

  topBand: {
    backgroundColor: NAVY,
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 28,
    overflow: 'hidden',
  },
  decoCircleL: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: GOLD_DIM, left: -60, top: -60,
  },
  decoCircleR: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.04)', right: -30, bottom: -50,
  },
  greeting: { fontSize: 17, fontWeight: '800', color: '#fff' },

  body: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' },

  iconWrap: {
    width: 130, height: 130, borderRadius: 40,
    backgroundColor: GOLD_DIM,
    borderWidth: 2, borderColor: 'rgba(200,150,12,0.4)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 28,
    ...Platform.select({
      ios: { shadowColor: GOLD, shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 6 },
    }),
  },

  textBlock:  { alignItems: 'center', marginBottom: 24 },
  headline:   { fontSize: 20, fontWeight: '800', color: NAVY, textAlign: 'center', letterSpacing: -0.3, marginBottom: 10 },
  subline:    { fontSize: 13, color: '#6B7280', textAlign: 'center', lineHeight: 20 },

  stepsCard: {
    backgroundColor: '#fff', borderRadius: 16, width: '100%', marginBottom: 28,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } },
      android: { elevation: 2 },
    }),
  },
  step:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  stepNum:   { width: 22, height: 22, borderRadius: 11, backgroundColor: NAVY, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  stepNumText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  stepText:  { fontSize: 13, color: '#374151', flex: 1 },

  enrollBtn: {
    backgroundColor: NAVY, borderRadius: 14, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%',
    ...Platform.select({
      ios: { shadowColor: NAVY, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
      android: { elevation: 5 },
    }),
  },
  enrollBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 18, gap: 8 },
  divLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  divLabel:{ fontSize: 10, color: '#9CA3AF', fontWeight: '600', letterSpacing: 0.5 },

  demoBtn: {
    borderWidth: 1.5, borderColor: NAVY, borderRadius: 14,
    paddingVertical: 13, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', width: '100%',
  },
  demoBtnText: { color: NAVY, fontWeight: '600', fontSize: 14 },

  // Dark states
  centeredFull: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  ringContainer: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', marginBottom: 32 },

  scanningTitle: { fontSize: 20, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 8 },
  scanningSub:   { fontSize: 13, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },

  successCircle: {
    width: 110, height: 110, borderRadius: 35,
    backgroundColor: '#059669', alignItems: 'center', justifyContent: 'center', marginBottom: 28,
    ...Platform.select({
      ios: { shadowColor: '#059669', shadowOpacity: 0.45, shadowRadius: 24, shadowOffset: { width: 0, height: 10 } },
      android: { elevation: 8 },
    }),
  },
  successTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 10 },
  successSub:   { fontSize: 14, color: 'rgba(255,255,255,0.6)', textAlign: 'center', lineHeight: 20 },
})
