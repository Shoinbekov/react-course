import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const LINKS = [
  { to: '/items', label: 'Items' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/about', label: 'About' },
]

export default function NavBar() {
  const [open, setOpen] = useState(false)
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  const close = () => setOpen(false)

  const handleLogout = async () => {
    await logout()
    close()
    navigate('/')
  }

  return (
    <header className="site-header">
      <div className="site-header__bar">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand__icon">+</span>
          PharmaFind
        </Link>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Закрыть' : 'Меню'}
        </button>
      </div>

      <nav id="main-menu" className={`site-nav ${open ? 'is-open' : ''}`} aria-label="Main">
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} className="site-nav__link" onClick={close}>
            {link.label}
          </NavLink>
        ))}

        {!loading &&
          (user ? (
            <>
              <NavLink to="/profile" className="site-nav__link" onClick={close}>
                Profile
              </NavLink>
              <button type="button" className="site-nav__link site-nav__button" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="site-nav__link" onClick={close}>
                Login
              </NavLink>
              <NavLink to="/signup" className="site-nav__link" onClick={close}>
                Signup
              </NavLink>
            </>
          ))}

        <NavLink to="/add" className="site-nav__link site-nav__cta" onClick={close}>
          + Add medicine
        </NavLink>
      </nav>
    </header>
  )
}