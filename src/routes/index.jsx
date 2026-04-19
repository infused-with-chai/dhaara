import { createBrowserRouter, Navigate } from 'react-router-dom'
import { useAuth } from '@contexts/AuthContext'
import LoginPage from '@pages/LoginPage'
import DashboardPage from '@pages/DashboardPage'
import AttendancePage from '@pages/AttendancePage'
import FeesPage from '@pages/FeesPage'
import StudentsPage from '@pages/StudentsPage'
import ProgressPage from '@pages/ProgressPage'
import AppShellLayout from '@components/layout/AppShellLayout'

function ProtectedRoute({ children }) {
  const { authed } = useAuth()
  return authed ? children : <Navigate to="/login" replace />
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppShellLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'attendance', element: <AttendancePage /> },
      { path: 'fees', element: <FeesPage /> },
      { path: 'students', element: <StudentsPage /> },
      { path: 'progress', element: <ProgressPage /> },
    ],
  },
])
