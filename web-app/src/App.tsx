import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'
import AppLayout from '@/components/layout/AppLayout'
import LoginPage from '@/pages/auth/LoginPage'
import DashboardPage from '@/pages/teacher/DashboardPage'
import SessionLivePage from '@/pages/teacher/SessionLivePage'
import StatsPage from '@/pages/teacher/StatsPage'
import AdminDashboardPage from '@/pages/admin/DashboardPage'
import AdminUsersPage from '@/pages/admin/UsersPage'

function PrivateRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/"
          element={
            <PrivateRoute>
              <AppLayout />
            </PrivateRoute>
          }
        >
          {/* Enseignant */}
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route
            path="dashboard"
            element={
              <PrivateRoute roles={['ENSEIGNANT', 'ADMIN']}>
                <DashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="seances/:id/live"
            element={
              <PrivateRoute roles={['ENSEIGNANT', 'ADMIN']}>
                <SessionLivePage />
              </PrivateRoute>
            }
          />
          <Route
            path="modules/:id/stats"
            element={
              <PrivateRoute roles={['ENSEIGNANT', 'ADMIN']}>
                <StatsPage />
              </PrivateRoute>
            }
          />

          {/* Admin */}
          <Route
            path="admin"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <AdminDashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="admin/users"
            element={
              <PrivateRoute roles={['ADMIN']}>
                <AdminUsersPage />
              </PrivateRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
