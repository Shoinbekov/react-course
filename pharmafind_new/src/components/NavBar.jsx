import { NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/items', label: 'Items' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/about', label: 'About' },
  { to: '/login', label: 'Login' },
]

export default function NavBar() {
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
          <NavLink to="/add" className="nav__link nav__link--primary">
            <span aria-hidden="true">+ </span>Add<span className="hide-sm"> medicine</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
