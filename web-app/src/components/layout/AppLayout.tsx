import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'
import { authApi } from '@/api/auth'

export default function AppLayout() {
  const { user, refreshToken, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    if (refreshToken) await authApi.logout(refreshToken).catch(() => null)
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-blue-700">SmartAttend</h1>
          <p className="text-xs text-gray-500 mt-1">FST Marrakech</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {(user?.role === 'ENSEIGNANT' || user?.role === 'ADMIN') && (
            <>
              <NavLink to="/dashboard" className={navClass}>Tableau de bord</NavLink>
            </>
          )}
          {user?.role === 'ADMIN' && (
            <>
              <NavLink to="/admin" className={navClass}>Admin — Vue globale</NavLink>
              <NavLink to="/admin/users" className={navClass}>Utilisateurs</NavLink>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <p className="text-sm font-medium text-gray-700">{user?.prenom} {user?.nom}</p>
          <p className="text-xs text-gray-500">{user?.role}</p>
          <button
            onClick={handleLogout}
            className="mt-2 text-sm text-red-600 hover:underline"
          >
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  )
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  `block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
    isActive
      ? 'bg-blue-50 text-blue-700'
      : 'text-gray-600 hover:bg-gray-100'
  }`
