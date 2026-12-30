import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import AppShell from './components/layout/AppShell.jsx'
import { AuthProvider } from './hooks/AuthProvider.jsx'
import { HabitProvider } from './hooks/HabitProvider.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import SignInPage from './pages/SignInPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import './App.css'

const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'))
const CalendarPage = lazy(() => import('./pages/CalendarPage.jsx'))
const HabitsPage = lazy(() => import('./pages/HabitsPage.jsx'))
const OverviewPage = lazy(() => import('./pages/OverviewPage.jsx'))

function DashboardLayout() {
  return (
    <HabitProvider>
      <AppShell />
    </HabitProvider>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/sign-up" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<Navigate to="/overview" replace />} />
              <Route path="/overview" element={<Suspense fallback={<div className="page-loading">Loading your dashboard...</div>}><OverviewPage /></Suspense>} />
              <Route path="/habits" element={<Suspense fallback={<div className="page-loading">Loading your dashboard...</div>}><HabitsPage /></Suspense>} />
              <Route path="/calendar" element={<Suspense fallback={<div className="page-loading">Loading your dashboard...</div>}><CalendarPage /></Suspense>} />
              <Route path="/analytics" element={<Suspense fallback={<div className="page-loading">Loading your dashboard...</div>}><AnalyticsPage /></Suspense>} />
              <Route path="*" element={<Navigate to="/overview" replace />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
