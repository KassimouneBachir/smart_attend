import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, LogOut, Bell, GraduationCap,
  Users, Menu, X, BookOpen, BarChart3, Calendar,
} from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { authApi } from '@/api/auth'

interface NavItem { label: string; to: string; icon: React.ElementType; end?: boolean }

const TEACHER_NAV: NavItem[] = [
  { label: 'Tableau de bord', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Mes Modules',     to: '/modules',   icon: BookOpen },
  { label: 'Mes Séances',     to: '/seances',   icon: Calendar },
]
const ADMIN_NAV: NavItem[] = [
  { label: 'Vue globale',  to: '/admin',             icon: BarChart3,     end: true },
  { label: 'Enseignants',  to: '/admin/enseignants', icon: GraduationCap           },
  { label: 'Modules',      to: '/admin/modules',     icon: BookOpen                },
  { label: 'Étudiants',    to: '/admin/etudiants',   icon: Users                   },
]

export default function AppLayout() {
  const { user, refreshToken, logout } = useAuthStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    if (refreshToken) await authApi.logout(refreshToken).catch(() => null)
    logout()
    navigate('/login')
  }

  const userFullName = user ? `${user.prenom} ${user.nom}` : ''
  const initials = userFullName.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase()
  const items = user?.role === 'ADMIN' ? ADMIN_NAV : TEACHER_NAV

  const Sidebar = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative', zIndex: 1 }}>
      {/* Logo */}
      <div className="sa-sidebar-logo">
        <div className="sa-logo-icon">
          <GraduationCap size={18} />
        </div>
        <div>
          <span className="sa-logo-title">SmartAttend</span>
          <span className="sa-logo-sub">FST Marrakech</span>
        </div>
        {/* Mobile close */}
        <button
          onClick={() => setOpen(false)}
          style={{
            marginLeft: 'auto', display: 'none',
            background: 'rgba(255,255,255,0.1)', border: 'none',
            borderRadius: 8, width: 30, height: 30,
            alignItems: 'center', justifyContent: 'center',
            color: '#fff', cursor: 'pointer',
          }}
          className="sa-close-btn"
        >
          <X size={16} />
        </button>
      </div>

      {/* Nav */}
      <nav className="sa-nav">
        <p className="sa-nav-section-label">Menu</p>
        {items.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `sa-nav-item${isActive ? ' active' : ''}`}
            onClick={() => setOpen(false)}
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '12px 0' }} />
        <p className="sa-nav-section-label">Ressources</p>

        <div className="sa-nav-item" style={{ cursor: 'default', opacity: 0.45 }}>
          <BookOpen size={17} />
          <span>Documentation</span>
        </div>
      </nav>

      {/* User footer */}
      <div className="sa-sidebar-footer">
        <div className="sa-user-card">
          <div className="sa-user-avatar">{initials}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p className="sa-user-name">{userFullName}</p>
            <p className="sa-user-role">{user?.role}</p>
          </div>
          <button onClick={handleLogout} className="sa-logout-btn" title="Déconnexion">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="sa-layout">
      {/* Desktop sidebar */}
      <aside className="sa-sidebar">
        <Sidebar />
      </aside>

      {/* Mobile overlay */}
      {open && <div className="sa-overlay" onClick={() => setOpen(false)} />}

      {/* Mobile sidebar */}
      <aside className={`sa-sidebar${open ? ' open' : ''}`} style={{
        position: 'fixed',
        display: typeof window !== 'undefined' && window.innerWidth <= 768 ? 'flex' : undefined,
      }}>
        <Sidebar />
      </aside>

      {/* Main */}
      <main className="sa-main">
        {/* Mobile topbar */}
        <div className="sa-topbar">
          <button className="sa-topbar-menu" onClick={() => setOpen(true)}>
            <Menu size={19} />
          </button>
          <div className="sa-topbar-brand">
            <GraduationCap size={17} />
            <span>SmartAttend</span>
          </div>
          <button className="sa-topbar-bell">
            <Bell size={18} />
          </button>
        </div>

        <div className="sa-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
