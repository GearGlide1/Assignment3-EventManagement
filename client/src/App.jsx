import { Navigate, Routes, Route } from 'react-router-dom'
import { useAuth } from './context/Auth'
import Layout from './layouts/Layout'
import Auth from './pages/Auth'
import Browse from './pages/Browse'
import Details from './pages/Details'
import Registrations from './pages/Registrations'
import Manage from './pages/Manage'
import Roster from './pages/Roster'

export default function App() {
  const { user, manager } = useAuth()
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Browse />} />
        <Route path="events/:id" element={<Details />} />
        <Route path="login" element={<Auth />} />
        <Route path="register" element={<Auth signup />} />
        {user?.role === 'student' && <Route path="registrations" element={<Registrations />} />}
        {manager && <Route path="manage" element={<Manage />} />}
        {manager && <Route path="manage/:id" element={<Roster />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
