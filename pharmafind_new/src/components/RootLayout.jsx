import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import NavBar from './NavBar'
import Spinner from './Spinner'

// Shared frame for every page: navigation on top, page content in <Outlet />.
// Suspense shows a spinner while a lazy-loaded page is downloaded; the nav stays visible.
export default function RootLayout() {
  return (
    <div className="app">
      <NavBar />

      <main className="container main">
        <Suspense fallback={<Spinner label="Loading page…" />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="footer">
        <div className="container">
          PharmaFind — medicine catalog for Almaty pharmacies. Demo data, not medical advice.
        </div>
      </footer>
    </div>
  )
}
