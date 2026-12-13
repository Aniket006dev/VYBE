import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { useAuth } from './context/useAuth.js'
import SiteLayout from './layouts/SiteLayout.jsx'

const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const EventsPage = lazy(() => import('./pages/EventsPage.jsx'))
const EventDetailsPage = lazy(() => import('./pages/EventDetailsPage.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'))
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))
const AdminLayout = lazy(() => import('./layouts/AdminLayout.jsx'))
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage.jsx'))
const AdminEventsPage = lazy(() => import('./pages/admin/AdminEventsPage.jsx'))
const AdminEventFormPage = lazy(() => import('./pages/admin/AdminEventFormPage.jsx'))
const AdminBookingsPage = lazy(() => import('./pages/admin/AdminBookingsPage.jsx'))

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <main className="route-loading" aria-live="polite">Loading your account…</main>
  return user ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <main className="route-loading" aria-live="polite">Loading your account...</main>
  if (!user) return <Navigate to="/login?returnTo=%2Fadmin" replace />
  return user.role === 'ADMIN' ? children : <Navigate to="/events" replace />
}

function AppRoutes() {
  return (
    <Suspense fallback={<main className="route-loading" aria-live="polite">Loading VYBE…</main>}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="events/:id" element={<EventDetailsPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="my-bookings" element={<PrivateRoute><MyBookingsPage /></PrivateRoute>} />
          <Route path="profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="*" element={<main className="route-loading"><h1>Page not found</h1><a className="text-link" href="/events">Explore events</a></main>} />
        </Route>
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="events" element={<AdminEventsPage />} />
        <Route path="events/create" element={<AdminEventFormPage />} />
        <Route path="events/:id/edit" element={<AdminEventFormPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
      </Routes>
    </Suspense>
  )
}

function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>
}

export default App
