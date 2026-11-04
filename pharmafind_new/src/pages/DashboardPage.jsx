import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Select from '../components/Select'
import Spinner from '../components/Spinner'
import StatusMessage from '../components/StatusMessage'
import { CATEGORIES, getMedicines } from '../services/service'
import { formatPrice } from '../utils/format'

const AVAILABILITY_OPTIONS = [
  { value: 'all', label: 'All medicines' },
  { value: 'in-stock', label: 'In stock only' },
  { value: 'rx', label: 'Prescription only' },
  { value: 'otc', label: 'Without prescription' },
]

// Loads ALL medicines once (the API returns pages, so we ask for a big page size).
function useAllMedicines() {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ status: 'loading', items: [], error: null })

  useEffect(() => {
    const controller = new AbortController()
    getMedicines({ pageSize: 1000 }, { signal: controller.signal })
      .then((data) => setState({ status: 'success', items: data.items, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', items: [], error })
      })
    return () => controller.abort()
  }, [attempt])

  // Retry shows the spinner right away, then runs the effect again.
  function retry() {
    setState({ status: 'loading', items: [], error: null })
    setAttempt((n) => n + 1)
  }

  return { ...state, retry }
}

export default function DashboardPage() {
  const { status, items, error, retry } = useAllMedicines()
  const [category, setCategory] = useState('')
  const [availability, setAvailability] = useState('all')

  // Statistics are derived from the filtered list, so the filters change every number.
  const filtered = useMemo(
    () =>
      items.filter((m) => {
        if (category && m.category !== category) return false
        if (availability === 'in-stock' && m.inStock === 0) return false
        if (availability === 'rx' && !m.prescription) return false
        if (availability === 'otc' && m.prescription) return false
        return true
      }),
    [items, category, availability],
  )

  const stats = useMemo(() => {
    const total = filtered.length
    const inStock = filtered.filter((m) => m.inStock > 0).length
    const rx = filtered.filter((m) => m.prescription).length
    const avgPrice = total ? Math.round(filtered.reduce((sum, m) => sum + m.price, 0) / total) : 0
    return { total, inStock, outOfStock: total - inStock, rx, avgPrice }
  }, [filtered])

  const byCategory = useMemo(() => countBy(filtered, 'category'), [filtered])
  const byForm = useMemo(() => countBy(filtered, 'form'), [filtered])
  const topExpensive = useMemo(() => [...filtered].sort((a, b) => b.price - a.price).slice(0, 5), [filtered])

  if (status === 'loading') return <Spinner label="Calculating statistics…" />
  if (status === 'error') {
    return (
      <StatusMessage tone="error" title="Could not load data" actionLabel="Try again" onAction={retry}>
        {error.message}
      </StatusMessage>
    )
  }

  return (
    <section className="dashboard">
      <h1>Dashboard</h1>
      <p className="muted">Numbers are calculated from the catalog data. Change the filters to update them.</p>

      <div className="filters">
        <Select
          label="Category"
          value={category}
          onChange={setCategory}
          options={CATEGORIES.map((c) => ({ value: c, label: c }))}
          placeholder="All categories"
        />
        <Select label="Availability" value={availability} onChange={setAvailability} options={AVAILABILITY_OPTIONS} />
      </div>

      <div className="stats-grid">
        <Stat label="Medicines" value={stats.total} />
        <Stat label="In stock" value={stats.inStock} hint={`${stats.outOfStock} out of stock`} />
        <Stat label="Prescription" value={stats.rx} hint={percent(stats.rx, stats.total)} />
        <Stat label="Average price" value={formatPrice(stats.avgPrice)} />
      </div>

      {stats.total === 0 ? (
        <StatusMessage tone="empty" title="No data for these filters">
          Try another category or availability.
        </StatusMessage>
      ) : (
        <div className="dashboard__grid">
          <section className="panel">
            <h2 className="panel__title">By category</h2>
            <Bars rows={byCategory} total={stats.total} linkParam="category" />
          </section>

          <section className="panel">
            <h2 className="panel__title">By form</h2>
            <Bars rows={byForm} total={stats.total} linkParam="form" />
          </section>

          <section className="panel dashboard__wide">
            <h2 className="panel__title">Most expensive</h2>
            <ol className="top-list">
              {topExpensive.map((m) => (
                <li key={m.id}>
                  <Link to={`/items/${m.id}`}>{m.name}</Link>
                  <span className="muted">{m.manufacturer}</span>
                  <span className="price">{formatPrice(m.price)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </section>
  )
}

function Stat({ label, value, hint }) {
  return (
    <div className="panel stat">
      <span className="stat__label">{label}</span>
      <strong className="stat__value">{value}</strong>
      {hint && <span className="muted">{hint}</span>}
    </div>
  )
}

// Horizontal bars; each row links to the catalog filtered by that value.
function Bars({ rows, total, linkParam }) {
  return (
    <ul className="bars">
      {rows.map(([label, count]) => (
        <li key={label} className="bars__row">
          <Link to={`/items?${linkParam}=${encodeURIComponent(label)}`} className="bars__label">
            {label}
          </Link>
          <div className="bars__track" aria-hidden="true">
            <div className="bars__fill" style={{ width: `${(count / total) * 100}%` }} />
          </div>
          <span className="bars__count">{count}</span>
        </li>
      ))}
    </ul>
  )
}

function countBy(list, key) {
  const counts = {}
  list.forEach((item) => {
    counts[item[key]] = (counts[item[key]] || 0) + 1
  })
  return Object.entries(counts).sort((a, b) => b[1] - a[1])
}

function percent(part, whole) {
  return whole ? `${Math.round((part / whole) * 100)}%` : '0%'
}
