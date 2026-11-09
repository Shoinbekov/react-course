import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage } from '../services/authService'

// Protected by ProtectedRoute in App.jsx, so user is always set here.
export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)

  async function handleLogout() {
    setError(null)
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (err) {
      setError(getAuthErrorMessage(err))
    }
  }

  return (
    <section className="login-page">
      <div className="panel login-form">
        <h1>Profile</h1>
        {error && <div className="notice notice--error">{error}</div>}
        <dl className="specs">
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>UID</dt>
          <dd className="mono">{user.uid}</dd>
        </dl>
        <button type="button" className="btn" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </section>
  )
}
