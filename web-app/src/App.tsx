import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'
import AppLayout from '@/components/layout/AppLayout'
import LoginPage from '@/pages/auth/LoginPage'
import DashboardPage from '@/pages/teacher/DashboardPage'
import TeacherModulesPage from '@/pages/teacher/ModulesPage'
import SessionsPage from '@/pages/teacher/SessionsPage'
import SessionLivePage from '@/pages/teacher/SessionLivePage'
import StatsPage from '@/pages/teacher/StatsPage'
import AdminDashboardPage from '@/pages/admin/DashboardPage'
import TeachersPage from '@/pages/admin/TeachersPage'
import StudentsPage from '@/pages/admin/StudentsPage'
import ModulesPage from '@/pages/admin/ModulesPage'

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
            path="modules"
            element={
              <PrivateRoute roles={['ENSEIGNANT', 'ADMIN']}>
                <TeacherModulesPage />
              </PrivateRoute>
            }
          />
          <Route
            path="seances"
            element={
              <PrivateRoute roles={['ENSEIGNANT', 'ADMIN']}>
                <SessionsPage />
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
          <Route path="admin" element={<PrivateRoute roles={['ADMIN']}><AdminDashboardPage /></PrivateRoute>} />
          <Route path="admin/enseignants" element={<PrivateRoute roles={['ADMIN']}><TeachersPage /></PrivateRoute>} />
          <Route path="admin/modules" element={<PrivateRoute roles={['ADMIN']}><ModulesPage /></PrivateRoute>} />
          <Route path="admin/etudiants" element={<PrivateRoute roles={['ADMIN']}><StudentsPage /></PrivateRoute>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
