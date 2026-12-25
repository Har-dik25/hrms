import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSession } from './context/session'
import Login from './pages/Login'
import MainLayout from './layouts/MainLayout'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Employees = lazy(() => import('./pages/Employees'))
const Attendance = lazy(() => import('./pages/Attendance'))
const Leave = lazy(() => import('./pages/Leave'))
const Payroll = lazy(() => import('./pages/Payroll'))
const Finance = lazy(() => import('./pages/Finance'))
const Performance = lazy(() => import('./pages/Performance'))
const Recruitment = lazy(() => import('./pages/Recruitment'))
const Training = lazy(() => import('./pages/Training'))
const Assets = lazy(() => import('./pages/Assets'))
const Settings = lazy(() => import('./pages/Settings'))

export default function App() {
  const { user } = useSession()
  return <BrowserRouter>
    <Suspense fallback={<div className="center">Loading…</div>}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/reset-password" element={<Login reset />} />
        <Route path="/" element={user ? <MainLayout key={user.id} /> : <Navigate to="/login" replace />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="employees" element={<Employees />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="leave" element={<Leave />} />
          <Route path="payroll" element={<Payroll />} />
          <Route path="finance" element={<Finance />} />
          <Route path="performance" element={<Performance />} />
          <Route path="recruitment/:id?" element={<Recruitment />} />
          <Route path="training" element={<Training />} />
          <Route path="assets" element={<Assets />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Suspense>
  </BrowserRouter>
}
