import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import SponsorDashboard from './pages/SponsorDashboard'
import Students from './pages/Students'
import Sponsors from './pages/Sponsors'
import Guardians from './pages/Guardians'
import Progress from './pages/Progress'
import Sponsorships from './pages/Sponsorships'
import { getToken, getUser, logout } from './services/auth'

function PrivateRoute({ children, roles }) {
  const token = getToken()
  const user = getUser()
  if (!token) return <Navigate to="/login" replace />
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/login" replace />
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<PrivateRoute roles={["admin"]}><AdminDashboard /></PrivateRoute>} />
        <Route path="/sponsor" element={<PrivateRoute roles={["sponsor"]}><SponsorDashboard /></PrivateRoute>} />
        <Route path="/students" element={<PrivateRoute roles={["admin","sponsor","guardian"]}><Students /></PrivateRoute>} />
        <Route path="/sponsors" element={<PrivateRoute roles={["admin"]}><Sponsors /></PrivateRoute>} />
        <Route path="/guardians" element={<PrivateRoute roles={["admin"]}><Guardians /></PrivateRoute>} />
        <Route path="/progress" element={<PrivateRoute roles={["admin","sponsor","guardian"]}><Progress /></PrivateRoute>} />
        <Route path="/sponsorships" element={<PrivateRoute roles={["admin"]}><Sponsorships /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(<App />)
