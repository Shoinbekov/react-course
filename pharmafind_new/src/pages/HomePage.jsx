import { Link } from 'react-router-dom'

const FEATURES = [
  { to: '/items', title: 'Catalog', text: 'Search, filter, sort and compare 120+ medicines.' },
  { to: '/dashboard', title: 'Dashboard', text: 'Stock, prescriptions and prices in one place.' },
  { to: '/add', title: 'Add a medicine', text: 'Put a new item into the catalog with a validated form.' },
]

export default function HomePage() {
  return (
    <>
      <section className="home-hero">
        <div>
          <h1>Medicines in Almaty pharmacies, compared</h1>
          <p className="home-hero__lead">
            Find a medicine by name or active ingredient, see who sells it cheapest and whether it is in stock.
          </p>
          <div className="home-hero__actions">
            <Link to="/items" className="btn">Browse catalog</Link>
            <Link to="/dashboard" className="btn btn--ghost">Open dashboard</Link>
          </div>
        </div>
        <svg className="home-hero__art" viewBox="0 0 200 200" role="img" aria-label="Pill and plus sign illustration">
          <circle cx="100" cy="100" r="92" fill="var(--color-primary-soft)" />
          <g transform="rotate(-35 100 100)">
            <rect x="48" y="80" width="104" height="40" rx="20" fill="var(--color-primary)" />
            <rect x="100" y="80" width="52" height="40" rx="20" fill="var(--color-primary-dark)" />
          </g>
          <circle cx="152" cy="52" r="14" fill="var(--color-success)" />
          <path d="M152 45v14M145 52h14" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </section>

      <section className="features">
        {FEATURES.map((feature) => (
          <Link key={feature.to} to={feature.to} className="panel feature-card">
            <h2 className="panel__title">{feature.title}</h2>
            <p className="muted">{feature.text}</p>
          </Link>
        ))}
      </section>
    </>
  )
}
