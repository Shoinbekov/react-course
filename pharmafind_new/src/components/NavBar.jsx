import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage } from '../services/authService'

const LINKS = [
  { to: '/items', label: 'Items' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/about', label: 'About' },
]

export default function NavBar() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      navigate('/')
    } catch (error) {
      window.alert(getAuthErrorMessage(error))
    }
  }

  return (
    <header className="header">
      <div className="container header__inner">
        <NavLink to="/" className="logo" end>
          <span className="logo__mark" aria-hidden="true">+</span>
          PharmaFind
        </NavLink>
        <nav className="nav" aria-label="Main">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className="nav__link">
              {link.label}
            </NavLink>
          ))}
          {!loading &&
            (user ? (
              <>
                <NavLink to="/profile" className="nav__link">Profile</NavLink>
                <button type="button" className="nav__link nav__button" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="nav__link">Login</NavLink>
                <NavLink to="/signup" className="nav__link">Signup</NavLink>
              </>
            ))}
          <NavLink to="/add" className="nav__link nav__link--primary">
            <span aria-hidden="true">+ </span>Add<span className="hide-sm"> medicine</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
