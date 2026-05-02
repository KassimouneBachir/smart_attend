import { useState } from 'react'
import {
  Button, TextField, Card, CardContent, Typography,
  Box, InputAdornment, IconButton as MuiIconButton, Alert, Divider
} from '@mui/material'
import { Eye, EyeOff, GraduationCap, Lock, Mail, BookOpen, Users, Shield } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/auth.store'

// ─── Données de démo — à retirer quand le backend sera disponible ─────────────
const DEMO_USERS = {
  ENSEIGNANT: {
    user: {
      id: 'demo-prof-1',
      nom: 'Benali',
      prenom: 'Dr. Ahmed',
      email: 'ahmed.benali@fst.ac.ma',
      role: 'ENSEIGNANT' as const,
      actif: true,
      // champs Teacher (grade/departement) inclus pour le dashboard
      grade: 'Professeur Habilité',
      departement: 'Génie Informatique',
    },
    tokens: { accessToken: 'demo-access-token', refreshToken: 'demo-refresh-token', expiresIn: 3600 },
  },
  ADMIN: {
    user: {
      id: 'demo-admin-1',
      nom: 'Idrissi',
      prenom: 'Karim',
      email: 'admin@fst.ac.ma',
      role: 'ADMIN' as const,
      actif: true,
    },
    tokens: { accessToken: 'demo-access-token', refreshToken: 'demo-refresh-token', expiresIn: 3600 },
  },
}
// ─────────────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { setError('Veuillez remplir tous les champs.'); return }
    setLoading(true)
    setError('')
    try {
      // Connexion réelle — fonctionnera quand le backend sera disponible
      const data = await authApi.login({ email, password })
      setAuth(data.user, data.tokens)
      navigate('/')
    } catch {
      setError('Email ou mot de passe incorrect.')
    } finally {
      setLoading(false)
    }
  }

  // ─── Connexion démo — à retirer quand le backend sera disponible ────────────
  const handleDemoLogin = (role: 'ENSEIGNANT' | 'ADMIN') => {
    const demo = DEMO_USERS[role]
    setAuth(demo.user as Parameters<typeof setAuth>[0], demo.tokens)
    navigate(role === 'ADMIN' ? '/admin' : '/dashboard')
  }
  // ───────────────────────────────────────────────────────────────────────────

  // Config des cards de rôles avec les données de démo
  const roleCards = [
    {
      role: 'Professeur',
      demoRole: 'ENSEIGNANT' as const,
      icon: <GraduationCap className="w-5 h-5" />,
      iconBg: '#dbeafe', iconColor: '#1a4a8a',
      badgeBg: '#dbeafe', badgeColor: '#1a4a8a',
      hoverBg: 'hover:bg-blue-50',
      badge: 'Accès démo →',
      clickable: true,
    },
    {
      role: 'Étudiant',
      demoRole: null,
      icon: <BookOpen className="w-5 h-5" />,
      iconBg: '#dcfce7', iconColor: '#15803d',
      badgeBg: '#dcfce7', badgeColor: '#15803d',
      hoverBg: '',
      badge: 'App mobile',
      clickable: false,
    },
    {
      role: 'Administrateur',
      demoRole: 'ADMIN' as const,
      icon: <Shield className="w-5 h-5" />,
      iconBg: '#f3e8ff', iconColor: '#7c3aed',
      badgeBg: '#f3e8ff', badgeColor: '#7c3aed',
      hoverBg: 'hover:bg-purple-50',
      badge: 'Accès démo →',
      clickable: true,
    },
  ]

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      {/* Left Panel - Branding */}
      <div
        className="hidden md:flex md:w-5/12 flex-col items-center justify-center p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #0f2e5c 0%, #1a4a8a 55%, #1e3a7a 100%)' }}
      >
        <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full opacity-10" style={{ border: '2px solid #c8960c' }} />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full opacity-10" style={{ border: '2px solid #c8960c' }} />
        <div className="absolute top-1/3 right-0 w-32 h-32 rounded-full opacity-5" style={{ background: '#c8960c' }} />

        <div className="relative z-10 text-center text-white max-w-sm">
          <div
            className="w-32 h-32 rounded-full mx-auto mb-8 flex items-center justify-center shadow-2xl"
            style={{ background: 'rgba(255,255,255,0.1)', border: '3px solid rgba(200,150,12,0.8)' }}
          >
            <GraduationCap className="w-16 h-16 text-white" />
          </div>
          <h1 className="text-4xl mb-3" style={{ fontWeight: 800 }}>FST Marrakech</h1>
          <p className="opacity-80 mb-1 text-lg">Faculté des Sciences et Techniques</p>
          <p className="opacity-60 text-sm mb-10">Université Cadi Ayyad</p>
          <div className="space-y-4 text-left">
            <div className="flex items-center gap-3 bg-white bg-opacity-10 rounded-xl p-4">
              <BookOpen className="w-6 h-6 opacity-80" style={{ color: '#c8960c' }} />
              <div>
                <p className="text-sm opacity-60">Matières gérées</p>
                <p className="font-semibold">Reconnaissance faciale</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white bg-opacity-10 rounded-xl p-4">
              <Users className="w-6 h-6 opacity-80" style={{ color: '#c8960c' }} />
              <div>
                <p className="text-sm opacity-60">Gestion des absences</p>
                <p className="font-semibold">Automatisée & temps réel</p>
              </div>
            </div>
          </div>
          <p className="mt-10 text-xs opacity-40">SmartAttend v1.0 — Système de Gestion des Absences</p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12">
        <div className="md:hidden text-center mb-8">
          <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: '#0f2e5c' }}>
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">FST Marrakech</h1>
          <p className="text-sm text-gray-500">SmartAttend — Gestion des Absences</p>
        </div>

        <Card className="w-full max-w-md shadow-xl" style={{ borderRadius: '16px' }}>
          <CardContent className="p-8">
            <Typography variant="h5" className="mb-2 font-bold text-gray-800">Connexion</Typography>
            <Typography variant="body2" className="text-gray-500 mb-6">Accédez à votre espace personnel</Typography>

            {error && (
              <Alert severity="warning" className="mb-4" onClose={() => setError('')}>{error}</Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <TextField
                fullWidth label="Adresse email" type="email"
                value={email} onChange={(e) => setEmail(e.target.value)}
                variant="outlined"
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Mail className="w-5 h-5 text-gray-400" /></InputAdornment>
                }}
              />
              <TextField
                fullWidth label="Mot de passe"
                type={showPassword ? 'text' : 'password'}
                value={password} onChange={(e) => setPassword(e.target.value)}
                variant="outlined"
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Lock className="w-5 h-5 text-gray-400" /></InputAdornment>,
                  endAdornment: (
                    <InputAdornment position="end">
                      <MuiIconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </MuiIconButton>
                    </InputAdornment>
                  )
                }}
              />
              <Button
                fullWidth type="submit" variant="contained" size="large" disabled={loading}
                style={{ background: '#0f2e5c', borderRadius: '10px', padding: '12px' }}
              >
                {loading ? 'Connexion...' : 'Se connecter'}
              </Button>
            </form>

            <Divider className="my-6">
              <Typography variant="caption" className="text-gray-400 px-2">ACCÈS RAPIDE — DÉMO</Typography>
            </Divider>

            {/* Cards de rôles — cliquables pour la démo */}
            <div className="space-y-3">
              {roleCards.map(({ role, demoRole, icon, iconBg, iconColor, badgeBg, badgeColor, hoverBg, badge, clickable }) => (
                <div
                  key={role}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${hoverBg} ${clickable ? 'cursor-pointer' : 'opacity-50'}`}
                  style={{
                    borderColor: clickable ? '#c7d2fe' : '#e2e8f0',
                    // surbrillance légère pour signaler que c'est cliquable
                    boxShadow: clickable ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
                  }}
                  onClick={() => {
                    // Connexion démo — à retirer quand le backend sera disponible
                    if (clickable && demoRole) handleDemoLogin(demoRole)
                  }}
                  title={clickable ? `Se connecter comme ${role} (démo)` : 'Disponible uniquement sur l\'application mobile'}
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: iconBg, color: iconColor }}>
                    {icon}
                  </div>
                  <p className="text-sm font-semibold text-gray-700">{role}</p>
                  <span className="ml-auto text-xs px-2 py-1 rounded-full font-medium" style={{ background: badgeBg, color: badgeColor }}>
                    {badge}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-xs text-gray-400 text-center">
          © 2026 FST Marrakech — Université Cadi Ayyad<br />SmartAttend — Système de Gestion des Absences
        </p>
      </div>
    </div>
  )
}
