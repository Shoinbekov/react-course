import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import RootLayout from './components/RootLayout'
import CatalogPage from './pages/CatalogPage'
import HomePage from './pages/HomePage'
import OfflinePage from './pages/OfflinePage'

// Lazy loading: these pages are downloaded only when the user opens them.
const MedicineDetailsPage = lazy(() => import('./pages/MedicineDetailsPage'))
const AddMedicinePage = lazy(() => import('./pages/AddMedicinePage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const OrdersPage = lazy(() => import('./pages/OrdersPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

// App.jsx only describes routes. Page state lives in the pages (or in the URL).
export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="items" element={<CatalogPage />} />
        <Route path="items/:id" element={<MedicineDetailsPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route path="add" element={<AddMedicinePage />} />
        <Route path="offline" element={<OfflinePage />} />

        {/* Pages below need a logged-in user. */}
        <Route element={<ProtectedRoute />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="orders" element={<OrdersPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
