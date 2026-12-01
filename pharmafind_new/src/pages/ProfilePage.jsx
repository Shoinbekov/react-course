import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import MedicineGrid from '../components/MedicineGrid'
import Spinner from '../components/Spinner'
import StatusMessage from '../components/StatusMessage'
import { useAuth } from '../hooks/useAuth'
import { usePersonal } from '../hooks/usePersonal'
import { getAuthErrorMessage } from '../services/authService'
import { getMedicinesByIds } from '../services/service'
import { formatPrice } from '../utils/format'

// Protected by ProtectedRoute in App.jsx, so user is always set here.
// Shows account info, favorites (with remove) and a summary of purchases.
export default function ProfilePage() {
  const { user, logout } = useAuth()
  const personal = usePersonal()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const [favState, setFavState] = useState({ key: null, status: 'loading', items: [], error: null })
  const [notice, setNotice] = useState(null)

  // Favorites are stored as IDs; here we load the medicines for them.
  const favKey = personal.favorites.join(',')
  useEffect(() => {
    let ignore = false
    getMedicinesByIds(favKey ? favKey.split(',') : [])
      .then((items) => {
        if (!ignore) setFavState({ key: favKey, status: 'success', items, error: null })
      })
      .catch((err) => {
        if (!ignore) setFavState({ key: favKey, status: 'error', items: [], error: err })
      })
    return () => {
      ignore = true
    }
  }, [favKey])

  // While the list for the current favorites is loading, show the loading state
  const favItems = favState.key === favKey ? favState : { status: 'loading', items: [], error: null }

  async function handleLogout() {
    setError(null)
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (err) {
      setError(getAuthErrorMessage(err))
    }
  }

  async function handleRemoveFavorite(medicineId) {
    setNotice(null)
    try {
      await personal.toggleFavorite(medicineId)
      setNotice({ type: 'success', text: 'Removed from favorites.' })
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    }
  }

  return (
    <section className="profile">
      <h1>Profile</h1>

      {error && <div className="notice notice--error">{error}</div>}
      {notice && <div className={`notice notice--${notice.type}`}>{notice.text}</div>}

      <div className="panel profile__account">
        <dl className="specs">
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>UID</dt>
          <dd className="mono">{user.uid}</dd>
        </dl>
        <button type="button" className="btn btn--ghost" onClick={handleLogout}>
          Log out
        </button>
      </div>

      <div className="profile__stats">
        <div className="panel stat">
          <span className="stat__label">Favorites</span>
          <strong className="stat__value">{personal.favorites.length}</strong>
        </div>
        <div className="panel stat">
          <span className="stat__label">Orders</span>
          <strong className="stat__value">{personal.orders.length}</strong>
          <Link to="/orders">Manage orders →</Link>
        </div>
        <div className="panel stat">
          <span className="stat__label">Total spent</span>
          <strong className="stat__value">{formatPrice(personal.orderTotal)}</strong>
        </div>
      </div>

      <h2>Favorites</h2>
      {favItems.status === 'loading' && <Spinner label="Loading favorites…" />}
      {favItems.status === 'error' && (
        <StatusMessage tone="error" title="Could not load favorites">
          {favItems.error?.message}
        </StatusMessage>
      )}
      {favItems.status === 'success' && favItems.items.length === 0 && (
        <StatusMessage tone="empty" title="No favorites yet">
          Open a medicine and press “Add to favorites”.
        </StatusMessage>
      )}
      {favItems.status === 'success' && favItems.items.length > 0 && (
        <>
          <MedicineGrid medicines={favItems.items} />
          <ul className="fav-remove">
            {favItems.items.map((m) => (
              <li key={m.id}>
                <span>{m.name}</span>
                <button type="button" className="btn btn--ghost" onClick={() => handleRemoveFavorite(m.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
