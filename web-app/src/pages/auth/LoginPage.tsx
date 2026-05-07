import { useState } from 'react'
import { Eye, EyeOff, GraduationCap, Lock, Mail, BookOpen, Users, Shield, ArrowRight, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/auth.store'

const DEMO_USERS = {
  ENSEIGNANT: {
    user: {
      id: 'demo-prof-1', nom: 'Benali', prenom: 'Dr. Ahmed',
      email: 'ahmed.benali@fst.ac.ma', role: 'ENSEIGNANT' as const, actif: true,
      grade: 'Professeur Habilité', departement: 'Génie Informatique',
    },
    tokens: { accessToken: 'demo-access-token', refreshToken: 'demo-refresh-token', expiresIn: 3600 },
  },
  ADMIN: {
    user: {
      id: 'demo-admin-1', nom: 'Idrissi', prenom: 'Karim',
      email: 'admin@fst.ac.ma', role: 'ADMIN' as const, actif: true,
    },
    tokens: { accessToken: 'demo-access-token', refreshToken: 'demo-refresh-token', expiresIn: 3600 },
  },
}

const ROLE_CARDS = [
  {
    role: 'Enseignant', demoRole: 'ENSEIGNANT' as const,
    icon: GraduationCap, badge: 'Démo →',
    accent: '#2563EB', accentBg: '#EFF6FF', border: '#BFDBFE',
    clickable: true,
  },
  {
    role: 'Étudiant', demoRole: null,
    icon: BookOpen, badge: 'Mobile',
    accent: '#059669', accentBg: '#ECFDF5', border: '#A7F3D0',
    clickable: false,
  },
  {
    role: 'Administrateur', demoRole: 'ADMIN' as const,
    icon: Shield, badge: 'Démo →',
    accent: '#7C3AED', accentBg: '#F5F3FF', border: '#DDD6FE',
    clickable: true,
  },
]

export default function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  const [email, setEmail]               = useState('')
  const [password, setPassword]         = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]               = useState('')
  const [loading, setLoading]           = useState(false)
  const [demoLoading, setDemoLoading]   = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { setError('Veuillez remplir tous les champs.'); return }
    setLoading(true); setError('')
    try {
      const data = await authApi.login({ email, password })
      setAuth(data.user, data.tokens)
      navigate('/')
    } catch {
      setError('Email ou mot de passe incorrect.')
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async (role: 'ENSEIGNANT' | 'ADMIN') => {
    setDemoLoading(role)
    await new Promise(r => setTimeout(r, 400))
    const demo = DEMO_USERS[role]
    setAuth(demo.user as Parameters<typeof setAuth>[0], demo.tokens)
    navigate(role === 'ADMIN' ? '/admin' : '/dashboard')
  }

  return (
    <>
      <style>{`
        .login-root {
          min-height: 100vh;
          display: flex;
          font-family: 'Inter', -apple-system, sans-serif;
          background: var(--bg, #F0F4F9);
        }

        /* ── Left Panel ── */
        .login-left {
          width: 45%;
          background: linear-gradient(160deg, #071435 0%, #0B1F4B 45%, #132d6a 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 40px;
          position: relative;
          overflow: hidden;
        }
        .login-left::before {
          content: '';
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse 70% 50% at 80% 10%, rgba(200,150,12,0.14) 0%, transparent 65%),
            radial-gradient(ellipse 50% 70% at 0% 85%, rgba(59,94,166,0.18) 0%, transparent 60%),
            radial-gradient(ellipse 40% 40% at 50% 50%, rgba(200,150,12,0.05) 0%, transparent 70%);
          pointer-events: none;
        }

        /* Orbs */
        .login-orb {
          position: absolute;
          border-radius: 50%;
          opacity: 0.07;
          animation: orb-drift 12s ease-in-out infinite;
        }
        .login-orb-1 {
          width: 280px; height: 280px;
          background: radial-gradient(circle, #C8960C, transparent);
          top: -60px; right: -60px;
          animation-delay: 0s;
        }
        .login-orb-2 {
          width: 200px; height: 200px;
          background: radial-gradient(circle, #3b82f6, transparent);
          bottom: -40px; left: -40px;
          animation-delay: -4s;
        }
        .login-orb-3 {
          width: 140px; height: 140px;
          background: radial-gradient(circle, #C8960C, transparent);
          bottom: 30%; right: 10%;
          animation-delay: -8s;
          opacity: 0.05;
        }

        .login-brand {
          position: relative; z-index: 1;
          text-align: center;
          animation: fade-up 0.6s var(--ease, ease) both;
        }
        .login-brand-icon {
          width: 100px; height: 100px;
          border-radius: 28px;
          background: rgba(255,255,255,0.08);
          border: 2px solid rgba(200,150,12,0.45);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 28px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1);
          backdrop-filter: blur(8px);
        }
        .login-brand-title {
          font-size: 2rem;
          font-weight: 800;
          color: #fff;
          letter-spacing: -0.02em;
          margin-bottom: 6px;
        }
        .login-brand-sub {
          font-size: 0.95rem;
          color: rgba(255,255,255,0.6);
          margin-bottom: 4px;
        }
        .login-brand-caption {
          font-size: 0.78rem;
          color: rgba(255,255,255,0.35);
          margin-bottom: 40px;
        }

        .login-features {
          position: relative; z-index: 1;
          width: 100%; max-width: 320px;
          display: flex; flex-direction: column; gap: 12px;
          animation: fade-up 0.6s 0.15s var(--ease, ease) both;
        }
        .login-feature {
          display: flex; align-items: center; gap: 14px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 14px;
          padding: 14px 16px;
          backdrop-filter: blur(4px);
        }
        .login-feature-icon {
          width: 36px; height: 36px;
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          background: rgba(200,150,12,0.15);
          flex-shrink: 0;
        }
        .login-feature-label { font-size: 0.72rem; color: rgba(255,255,255,0.45); margin-bottom: 1px; }
        .login-feature-value { font-size: 0.85rem; font-weight: 600; color: rgba(255,255,255,0.88); }

        .login-left-footer {
          position: absolute; bottom: 24px;
          font-size: 0.7rem; color: rgba(255,255,255,0.2);
          z-index: 1;
        }

        /* ── Right Panel ── */
        .login-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 24px;
          overflow-y: auto;
        }

        .login-card {
          width: 100%;
          max-width: 420px;
          animation: scale-in 0.4s var(--ease-spring, cubic-bezier(0.34,1.56,0.64,1)) both;
        }

        /* Mobile brand */
        .login-mobile-brand {
          display: none;
          text-align: center;
          margin-bottom: 28px;
        }
        .login-mobile-brand-icon {
          width: 64px; height: 64px;
          border-radius: 18px;
          background: var(--primary, #0B1F4B);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 12px;
          box-shadow: 0 8px 24px rgba(11,31,75,0.2);
        }

        .login-heading {
          font-size: 1.6rem;
          font-weight: 800;
          color: #0F172A;
          letter-spacing: -0.02em;
          margin-bottom: 4px;
        }
        .login-subheading {
          font-size: 0.875rem;
          color: #64748B;
          margin-bottom: 28px;
        }

        /* Error */
        .login-error {
          display: flex; align-items: center; gap: 8px;
          background: #FFF1F2;
          border: 1px solid #FECDD3;
          border-left: 3px solid #E11D48;
          color: #9F1239;
          border-radius: 10px;
          padding: 12px 14px;
          font-size: 0.82rem;
          font-weight: 500;
          margin-bottom: 16px;
          animation: fade-up 0.2s ease both;
        }

        /* Form */
        .login-field { margin-bottom: 14px; }
        .login-label {
          display: block;
          font-size: 0.78rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 6px;
          letter-spacing: 0.01em;
        }
        .login-input-wrap {
          position: relative;
          display: flex; align-items: center;
        }
        .login-input-icon {
          position: absolute; left: 13px;
          color: #94A3B8;
          display: flex; align-items: center;
          pointer-events: none;
        }
        .login-input {
          width: 100%;
          padding: 11px 12px 11px 40px;
          border: 1.5px solid #E2E8F0;
          border-radius: 10px;
          font-size: 0.875rem;
          font-family: inherit;
          color: #0F172A;
          background: #fff;
          outline: none;
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .login-input:focus {
          border-color: #0B1F4B;
          box-shadow: 0 0 0 3px rgba(11,31,75,0.08);
        }
        .login-input-toggle {
          position: absolute; right: 12px;
          background: none; border: none;
          color: #94A3B8; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          padding: 4px;
          border-radius: 6px;
          transition: color 0.15s ease;
        }
        .login-input-toggle:hover { color: #64748B; }

        /* Submit btn */
        .login-submit {
          width: 100%;
          padding: 13px;
          background: linear-gradient(135deg, #0B1F4B 0%, #1a3a8a 100%);
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 0.9rem;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: all 0.2s ease;
          box-shadow: 0 4px 14px rgba(11,31,75,0.25);
          margin-top: 6px;
          letter-spacing: 0.01em;
        }
        .login-submit:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(11,31,75,0.3);
        }
        .login-submit:disabled { opacity: 0.65; cursor: not-allowed; }

        /* Divider */
        .login-divider {
          display: flex; align-items: center; gap: 12px;
          margin: 22px 0 18px;
          color: #94A3B8;
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .login-divider::before, .login-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #E2E8F0;
        }

        /* Demo cards */
        .login-demo-grid {
          display: flex; flex-direction: column; gap: 8px;
        }
        .demo-card {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1.5px solid #E2E8F0;
          background: #fff;
          cursor: default;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .demo-card.clickable {
          cursor: pointer;
        }
        .demo-card.clickable:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 16px rgba(0,0,0,0.06);
        }
        .demo-card.disabled { opacity: 0.45; pointer-events: none; }
        .demo-card-icon {
          width: 38px; height: 38px;
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }
        .demo-card.clickable:hover .demo-card-icon {
          transform: scale(1.08);
        }
        .demo-card-label { font-size: 0.72rem; color: #94A3B8; margin-bottom: 1px; font-weight: 500; }
        .demo-card-name { font-size: 0.875rem; font-weight: 700; color: #0F172A; }
        .demo-card-badge {
          margin-left: auto;
          display: flex; align-items: center; gap: 4px;
          font-size: 0.7rem; font-weight: 700;
          padding: 3px 9px;
          border-radius: 99px;
          flex-shrink: 0;
        }
        .demo-loading-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: currentColor;
          animation: pulse-dot 0.8s ease infinite;
        }

        /* Footer */
        .login-footer {
          text-align: center;
          margin-top: 24px;
          font-size: 0.72rem;
          color: #94A3B8;
          line-height: 1.6;
        }

        @media (max-width: 768px) {
          .login-left { display: none; }
          .login-mobile-brand { display: block; }
          .login-right { padding: 32px 20px; }
        }

        @keyframes orb-drift {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33%       { transform: translate(18px, -14px) scale(1.04); }
          66%       { transform: translate(-10px, 8px) scale(0.97); }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.94); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.4; transform: scale(0.7); }
        }
      `}</style>

      <div className="login-root">
        {/* Left panel */}
        <div className="login-left">
          <div className="login-orb login-orb-1" />
          <div className="login-orb login-orb-2" />
          <div className="login-orb login-orb-3" />

          <div className="login-brand">
            <div className="login-brand-icon">
              <GraduationCap size={48} color="#C8960C" />
            </div>
            <h1 className="login-brand-title">SmartAttend</h1>
            <p className="login-brand-sub">Faculté des Sciences et Techniques</p>
            <p className="login-brand-caption">Université Cadi Ayyad · Marrakech</p>
          </div>

          <div className="login-features">
            <div className="login-feature">
              <div className="login-feature-icon">
                <Users size={16} color="#C8960C" />
              </div>
              <div>
                <p className="login-feature-label">Gestion des présences</p>
                <p className="login-feature-value">Automatisée & temps réel</p>
              </div>
            </div>
            <div className="login-feature">
              <div className="login-feature-icon">
                <Sparkles size={16} color="#C8960C" />
              </div>
              <div>
                <p className="login-feature-label">Reconnaissance</p>
                <p className="login-feature-value">Technologie faciale IA</p>
              </div>
            </div>
            <div className="login-feature">
              <div className="login-feature-icon">
                <BookOpen size={16} color="#C8960C" />
              </div>
              <div>
                <p className="login-feature-label">Suivi académique</p>
                <p className="login-feature-value">Statistiques & alertes</p>
              </div>
            </div>
          </div>

          <p className="login-left-footer">SmartAttend v1.0 — Système de Gestion des Absences</p>
        </div>

        {/* Right panel */}
        <div className="login-right">
          <div className="login-card">
            {/* Mobile brand */}
            <div className="login-mobile-brand">
              <div className="login-mobile-brand-icon">
                <GraduationCap size={30} color="#fff" />
              </div>
              <h2 style={{ fontWeight: 800, color: '#0F172A', marginBottom: 2 }}>SmartAttend</h2>
              <p style={{ fontSize: '0.82rem', color: '#64748B' }}>FST Marrakech</p>
            </div>

            <h2 className="login-heading">Connexion</h2>
            <p className="login-subheading">Accédez à votre espace personnel</p>

            {error && (
              <div className="login-error">
                <Shield size={15} />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label className="login-label">Adresse e-mail</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon"><Mail size={16} /></span>
                  <input
                    type="email" className="login-input"
                    placeholder="vous@fst.ac.ma"
                    value={email} onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="login-field">
                <label className="login-label">Mot de passe</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon"><Lock size={16} /></span>
                  <input
                    type={showPassword ? 'text' : 'password'} className="login-input"
                    placeholder="••••••••"
                    value={password} onChange={e => setPassword(e.target.value)}
                    style={{ paddingRight: 42 }}
                  />
                  <button
                    type="button" className="login-input-toggle"
                    onClick={() => setShowPassword(v => !v)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="login-submit" disabled={loading}>
                {loading ? (
                  <>
                    <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                    Connexion…
                  </>
                ) : (
                  <>Se connecter <ArrowRight size={16} /></>
                )}
              </button>
            </form>

            <div className="login-divider">Accès rapide démo</div>

            <div className="login-demo-grid">
              {ROLE_CARDS.map(({ role, demoRole, icon: Icon, badge, accent, accentBg, border, clickable }) => (
                <div
                  key={role}
                  className={`demo-card ${clickable ? 'clickable' : 'disabled'}`}
                  style={{ borderColor: clickable ? border : '#E2E8F0' }}
                  onClick={() => { if (clickable && demoRole) handleDemoLogin(demoRole) }}
                >
                  <div className="demo-card-icon" style={{ background: accentBg }}>
                    <Icon size={18} color={accent} />
                  </div>
                  <div>
                    <p className="demo-card-label">Rôle</p>
                    <p className="demo-card-name">{role}</p>
                  </div>
                  <div
                    className="demo-card-badge"
                    style={{ background: accentBg, color: accent }}
                  >
                    {demoRole && demoLoading === demoRole ? (
                      <span className="demo-loading-dot" />
                    ) : (
                      badge
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="login-footer">
              © 2026 FST Marrakech — Université Cadi Ayyad<br />
              SmartAttend — Système de Gestion des Absences
            </p>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  )
}
