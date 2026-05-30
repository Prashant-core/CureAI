import { Routes, Route, Navigate } from 'react-router-dom'
import Landing   from './pages/Landing'
import Login     from './pages/Login'
import Signup    from './pages/Signup'
import Dashboard from './pages/Dashboard'

function getUser() {
  try { return JSON.parse(localStorage.getItem('cureai_user')) } catch { return null }
}

export default function App() {
  const user = getUser()
  return (
    <Routes>
      <Route path="/"       element={<Landing />} />
      <Route path="/login"  element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/app"    element={user ? <Dashboard /> : <Navigate to="/login" />} />
    </Routes>
  )
}
