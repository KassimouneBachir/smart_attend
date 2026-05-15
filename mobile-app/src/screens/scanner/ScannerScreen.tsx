import { useState, useRef, useEffect, useCallback } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Dimensions, Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/store/auth.store'
import { authApi } from '@/api/auth'
import { storage } from '@/utils/storage'

const { width: SCREEN_W } = Dimensions.get('window')
const VF_W = SCREEN_W - 56
const VF_H = 260

const NAVY  = '#0B1F4B'
const GOLD  = '#C8960C'
const GREEN = '#059669'
const RED   = '#E11D48'

type ScanState = 'idle' | 'scanning' | 'captured' | 'sending' | 'success'

const DEMO_SESSION = {
  module: 'Algorithmique & Structures de Données',
  code: 'ASD301',
  salle: 'Amphi A · Bât. B',
  studentsExpected: 42,
}
const DEMO_RESULTS = { detected: 38, presents: 35, absents: 3 }

// ─── Sub-components ───────────────────────────────────────────────────────────

function PulseDot({ delay }: { delay: number }) {
  const anim = useRef(new Animated.Value(0.3)).current
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1,   duration: 500, delay, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.3, duration: 500,        useNativeDriver: true }),
      ])
    ).start()
  }, [])
  return <Animated.View style={[s.dot, { opacity: anim }]} />
}

function SpinIcon() {
  const rot = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.loop(
      Animated.timing(rot, { toValue: 1, duration: 1100, useNativeDriver: true })
    ).start()
  }, [])
  return (
    <Animated.View style={{ transform: [{ rotate: rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
      <Ionicons name="reload-outline" size={34} color={GOLD} />
    </Animated.View>
  )
}

function ResultChip({ value, label, color }: { value: number; label: string; color: string }) {
  const anim = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 9 }).start()
  }, [])
  return (
    <Animated.View style={[s.resultChip, { borderColor: color + '44', opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }]}>
      <Text style={[s.resultChipVal, { color }]}>{value}</Text>
      <Text style={s.resultChipLabel}>{label}</Text>
    </Animated.View>
  )
}

// ─── Scanner screen ───────────────────────────────────────────────────────────

export default function ScannerScreen() {
  const { user, refreshToken, logout } = useAuthStore()
  const [state, setState] = useState<ScanState>('idle')

  const scanLineY  = useRef(new Animated.Value(0)).current
  const scanLoop   = useRef<Animated.CompositeAnimation | null>(null)
  const headerAnim = useRef(new Animated.Value(0)).current
  const bodyAnim   = useRef(new Animated.Value(0)).current
  const overlayAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.sequence([
      Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 12 }),
      Animated.timing(bodyAnim,   { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start()
  }, [])

  useEffect(() => {
    if (state === 'captured' || state === 'success') {
      Animated.spring(overlayAnim, { toValue: 1, useNativeDriver: true, tension: 55, friction: 11 }).start()
    } else {
      overlayAnim.setValue(0)
    }
  }, [state])

  const startScan = useCallback((quick = false) => {
    setState('scanning')
    scanLineY.setValue(0)
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineY, { toValue: VF_H - 2, duration: 1600, useNativeDriver: true }),
        Animated.timing(scanLineY, { toValue: 0,        duration: 1600, useNativeDriver: true }),
      ])
    )
    scanLoop.current = loop
    loop.start()
    setTimeout(() => {
      scanLoop.current?.stop()
      scanLineY.setValue(0)
      setState('captured')
    }, quick ? 1400 : 3000)
  }, [])

  const handleSend = useCallback(() => {
    setState('sending')
    setTimeout(() => setState('success'), 2200)
  }, [])

  const handleReset = useCallback(() => {
    setState('idle')
    scanLineY.setValue(0)
  }, [])

  const handleLogout = async () => {
    if (refreshToken) await authApi.logout(refreshToken).catch(() => null)
    await storage.clearTokens()
    logout()
  }

  const isScanning = state === 'scanning'
  const isCaptured = state === 'captured'
  const isSending  = state === 'sending'
  const isSuccess  = state === 'success'

  const userFullName = user ? `${user.prenom} ${user.nom}` : ''

  return (
    <View style={s.root}>
      {/* Simulated dark camera background */}
      <View style={s.cameraBg} />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>

        {/* ── Header ─────────────────────────────────────────── */}
        <Animated.View style={[s.header, {
          opacity: headerAnim,
          transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }],
        }]}>
          <View style={{ flex: 1 }}>
            <View style={s.liveBadge}>
              <View style={s.liveDot} />
              <Text style={s.liveBadgeText}>EN DIRECT</Text>
            </View>
            <Text style={s.sessionModule} numberOfLines={1}>{DEMO_SESSION.module}</Text>
            <Text style={s.sessionMeta}>{DEMO_SESSION.code} · {DEMO_SESSION.salle}</Text>
          </View>
          <TouchableOpacity style={s.demoBtn} onPress={() => { if (state === 'idle') startScan(true) }}>
            <Ionicons name="flask-outline" size={13} color={GOLD} />
            <Text style={s.demoBtnText}> Démo</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Viewfinder ─────────────────────────────────────── */}
        <Animated.View style={[s.vfWrap, { opacity: bodyAnim }]}>
          <View style={s.vf}>
            {/* Corner brackets */}
            <View style={[s.corner, s.cTL]} />
            <View style={[s.corner, s.cTR]} />
            <View style={[s.corner, s.cBL]} />
            <View style={[s.corner, s.cBR]} />

            {/* Scan line */}
            {isScanning && (
              <Animated.View style={[s.scanLine, { transform: [{ translateY: scanLineY }] }]} />
            )}

            {/* Idle hint */}
            {state === 'idle' && (
              <View style={s.vfHint}>
                <Ionicons name="scan-outline" size={32} color="rgba(255,255,255,0.35)" />
                <Text style={s.vfHintText}>Pointez la caméra vers la salle</Text>
              </View>
            )}

            {/* Scanning hint */}
            {isScanning && (
              <Text style={[s.vfHintText, { color: GOLD + 'cc' }]}>Analyse en cours…</Text>
            )}

            {/* Captured overlay */}
            {(isCaptured || isSending || isSuccess) && (
              <Animated.View style={[s.capturedOverlay, { opacity: overlayAnim }]}>
                <View style={s.capturedCheck}>
                  <Ionicons name="checkmark" size={28} color={GREEN} />
                </View>
                <Text style={s.capturedTitle}>Scan capturé</Text>
                <Text style={s.capturedSub}>{DEMO_RESULTS.detected} étudiants détectés</Text>
              </Animated.View>
            )}
          </View>

          {/* Students count chip */}
          <View style={s.countRow}>
            <View style={s.countChip}>
              <Ionicons name="people-outline" size={13} color="rgba(255,255,255,0.65)" />
              <Text style={s.countText}>{DEMO_SESSION.studentsExpected} étudiants attendus</Text>
            </View>
          </View>
        </Animated.View>

        {/* ── Controls ───────────────────────────────────────── */}
        <View style={s.controls}>

          {/* IDLE */}
          {state === 'idle' && (
            <View style={s.controlsInner}>
              <Text style={s.controlHint}>Appuyez pour scanner la salle</Text>
              <TouchableOpacity style={s.captureBtn} onPress={() => startScan()} activeOpacity={0.88}>
                <View style={s.captureBtnCore}>
                  <Ionicons name="camera" size={30} color={NAVY} />
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* SCANNING */}
          {isScanning && (
            <View style={s.controlsInner}>
              <View style={s.dotsRow}>
                <PulseDot delay={0} /><PulseDot delay={180} /><PulseDot delay={360} />
              </View>
              <Text style={s.scanningText}>Analyse de la salle en cours…</Text>
              <Text style={s.scanningSubText}>Ne bougez pas la caméra</Text>
            </View>
          )}

          {/* CAPTURED */}
          {isCaptured && (
            <Animated.View style={[s.controlsInner, { opacity: overlayAnim }]}>
              <TouchableOpacity style={s.sendBtn} onPress={handleSend} activeOpacity={0.88}>
                <Ionicons name="cloud-upload-outline" size={20} color="#fff" />
                <Text style={s.sendBtnText}>Analyser et envoyer à l'IA</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleReset} style={{ marginTop: 10 }}>
                <Text style={s.retakeText}>Recommencer le scan</Text>
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* SENDING */}
          {isSending && (
            <View style={s.controlsInner}>
              <SpinIcon />
              <Text style={s.sendingText}>L'IA identifie chaque étudiant…</Text>
              <Text style={s.sendingSub}>Mise à jour des présences en cours</Text>
            </View>
          )}

          {/* SUCCESS */}
          {isSuccess && (
            <Animated.View style={[s.controlsInner, { opacity: overlayAnim }]}>
              <Text style={s.successTitle}>✓ Analyse terminée</Text>
              <View style={s.resultsRow}>
                <ResultChip value={DEMO_RESULTS.detected} label="Détectés" color="rgba(255,255,255,0.8)" />
                <ResultChip value={DEMO_RESULTS.presents} label="Présents"  color={GREEN} />
                <ResultChip value={DEMO_RESULTS.absents}  label="Absents"   color={RED}   />
              </View>
              <TouchableOpacity style={s.newSessionBtn} onPress={handleReset} activeOpacity={0.85}>
                <Ionicons name="refresh" size={16} color="rgba(255,255,255,0.85)" />
                <Text style={s.newSessionText}>Nouvelle session</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>

        {/* ── Footer ─────────────────────────────────────────── */}
        <View style={s.footer}>
          <TouchableOpacity style={s.footerContent} onPress={handleLogout} activeOpacity={0.7}>
            <Ionicons name="person-circle-outline" size={14} color="rgba(255,255,255,0.3)" />
            <Text style={s.footerName}>{userFullName}</Text>
            <Text style={s.footerRole}> · {user?.role}</Text>
            <View style={s.logoutHint}>
              <Ionicons name="log-out-outline" size={13} color="rgba(255,255,255,0.25)" />
            </View>
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </View>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const CORNER = 28
const BORDER = 3

const s = StyleSheet.create({
  root:     { flex: 1, backgroundColor: '#080e1a' },
  cameraBg: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#0a0d14',
  },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingHorizontal: 20, paddingVertical: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(5,150,105,0.18)',
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
    alignSelf: 'flex-start', marginBottom: 6,
    borderWidth: 1, borderColor: 'rgba(5,150,105,0.3)',
  },
  liveDot:       { width: 6, height: 6, borderRadius: 3, backgroundColor: GREEN },
  liveBadgeText: { fontSize: 10, fontWeight: '800', color: GREEN, letterSpacing: 0.6 },
  sessionModule: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 2 },
  sessionMeta:   { fontSize: 12, color: 'rgba(255,255,255,0.45)' },
  demoBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(200,150,12,0.14)',
    borderWidth: 1, borderColor: 'rgba(200,150,12,0.35)',
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7,
    marginTop: 4,
  },
  demoBtnText: { fontSize: 12, fontWeight: '700', color: GOLD },

  // Viewfinder
  vfWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 },
  vf: {
    width: VF_W, height: VF_H,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.025)',
  },

  // Corners
  corner:  { position: 'absolute', width: CORNER, height: CORNER, borderColor: GOLD },
  cTL: { top: 0, left: 0, borderTopWidth: BORDER, borderLeftWidth: BORDER, borderTopLeftRadius: 4 },
  cTR: { top: 0, right: 0, borderTopWidth: BORDER, borderRightWidth: BORDER, borderTopRightRadius: 4 },
  cBL: { bottom: 0, left: 0, borderBottomWidth: BORDER, borderLeftWidth: BORDER, borderBottomLeftRadius: 4 },
  cBR: { bottom: 0, right: 0, borderBottomWidth: BORDER, borderRightWidth: BORDER, borderBottomRightRadius: 4 },

  // Scan line
  scanLine: {
    position: 'absolute', left: 0, right: 0, height: 2,
    backgroundColor: GOLD, opacity: 0.9,
    ...Platform.select({
      ios: { shadowColor: GOLD, shadowOpacity: 1, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
    }),
  },

  // Viewfinder status
  vfHint:     { alignItems: 'center', gap: 10 },
  vfHintText: { fontSize: 13, color: 'rgba(255,255,255,0.45)', textAlign: 'center', paddingHorizontal: 24 },

  // Captured overlay
  capturedOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(5,150,105,0.14)',
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  capturedCheck: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(5,150,105,0.25)', borderWidth: 2, borderColor: GREEN,
    alignItems: 'center', justifyContent: 'center',
  },
  capturedTitle: { fontSize: 16, fontWeight: '800', color: '#fff' },
  capturedSub:   { fontSize: 13, color: 'rgba(255,255,255,0.65)' },

  // Count chip
  countRow:  { flexDirection: 'row' },
  countChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  countText: { fontSize: 12, color: 'rgba(255,255,255,0.65)', fontWeight: '600' },

  // Controls
  controls:      { minHeight: 160, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 8 },
  controlsInner: { width: '100%', alignItems: 'center', gap: 12 },
  controlHint:   { fontSize: 13, color: 'rgba(255,255,255,0.4)' },

  // Capture button
  captureBtn: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center', justifyContent: 'center',
  },
  captureBtnCore: {
    width: 66, height: 66, borderRadius: 33,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
  },

  // Scanning state
  dotsRow:       { flexDirection: 'row', gap: 8 },
  dot:           { width: 9, height: 9, borderRadius: 5, backgroundColor: GOLD },
  scanningText:  { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  scanningSubText:{ fontSize: 12, color: 'rgba(255,255,255,0.4)' },

  // Send button
  sendBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: NAVY, borderRadius: 14,
    paddingVertical: 16, width: '100%',
    ...Platform.select({
      ios: { shadowColor: NAVY, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 6 },
    }),
  },
  sendBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  retakeText:  { fontSize: 13, color: 'rgba(255,255,255,0.35)' },

  // Sending state
  sendingText: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  sendingSub:  { fontSize: 12, color: 'rgba(255,255,255,0.4)' },

  // Success
  successTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  resultsRow:   { flexDirection: 'row', gap: 10, width: '100%' },
  resultChip: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 14, padding: 14, alignItems: 'center',
    borderWidth: 1,
  },
  resultChipVal:   { fontSize: 30, fontWeight: '900', lineHeight: 34 },
  resultChipLabel: { fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 2 },
  newSessionBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderRadius: 12, paddingVertical: 13, width: '100%',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  newSessionText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.85)' },

  // Footer
  footer: { paddingBottom: 6, alignItems: 'center' },
  footerContent: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerName: { fontSize: 11, color: 'rgba(255,255,255,0.3)', fontWeight: '500' },
  footerRole: { fontSize: 11, color: 'rgba(255,255,255,0.2)' },
  logoutHint: { marginLeft: 6 },
})
