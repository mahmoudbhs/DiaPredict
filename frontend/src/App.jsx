import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import AdminDashboard from './pages/AdminDashboard'
import PatientDashboard from './pages/PatientDashboard'
import AdminPatients from './pages/AdminPatients'
import AdminWatchlist from './pages/AdminWatchlist'
import AdminModelPage from './pages/AdminModelPage'
import AdminAnalyses from './pages/AdminAnalyses'
import AdminStatistics from './pages/AdminStatistics'
import AdminSimulation from './pages/AdminSimulation'
import AdminSettings from './pages/AdminSettings'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './layouts/AppLayout'
import AuthLayout from './layouts/AuthLayout'

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<LoginPage />} />
          <Route path="/forgot-password" element={<LoginPage />} />
          <Route path="/reset-password" element={<LoginPage />} />
        </Route>

        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/patients" element={<AdminPatients />} />
            <Route path="/admin/analyses" element={<AdminAnalyses />} />
            <Route path="/admin/watchlist" element={<AdminWatchlist />} />
            <Route path="/admin/statistics" element={<AdminStatistics />} />
            <Route path="/admin/model" element={<AdminModelPage />} />
            <Route path="/admin/simulation" element={<AdminSimulation />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>

          <Route element={<ProtectedRoute role="patient" />}>
            <Route path="/patient" element={<PatientDashboard />} />
            <Route path="/dashboard" element={<PatientDashboard />} />
            <Route path="/prediction" element={<PatientDashboard />} />
            <Route path="/result" element={<PatientDashboard />} />
            <Route path="/history" element={<PatientDashboard />} />
            <Route path="/profile" element={<PatientDashboard />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
