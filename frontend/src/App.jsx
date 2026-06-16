import { Routes, Route, Navigate } from 'react-router-dom'
import Landing   from './pages/Landing'
import Login     from './pages/Login'
import Signup    from './pages/Signup'
import Dashboard from './pages/Dashboard'

function getUser() {
  try {
    const u = JSON.parse(localStorage.getItem('cureai_user'))
    return u && u.token ? u : null
  } catch { return null }
}

function Protected({ children }) {
  return getUser() ? children : <Navigate to="/login" replace />
}

function GuestOnly({ children }) {
  return getUser() ? <Navigate to="/app" replace /> : children
}

export default function App() {
  return (
    <Routes>
      <Route path="/"       element={<Landing />} />
      <Route path="/login"  element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
      <Route path="/app"    element={<Protected><Dashboard /></Protected>} />
      <Route path="*"       element={<Navigate to="/" replace />} />
    </Routes>
  )
}
