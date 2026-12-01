import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import AlternativesList from '../components/AlternativesList'
import Badge from '../components/Badge'
import QuantityPicker from '../components/QuantityPicker'
import Rating from '../components/Rating'
import Spinner from '../components/Spinner'
import StatusMessage from '../components/StatusMessage'
import StockBadge from '../components/StockBadge'
import { useAuth } from '../hooks/useAuth'
import { useMedicine } from '../hooks/useMedicineData'
import { usePersonal } from '../hooks/usePersonal'
import { formatDate, formatPrice } from '../utils/format'

export default function MedicineDetailsPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const justCreated = location.state?.created === true
  const { data: m, error, isPending, refetch } = useMedicine(id)
  const { user } = useAuth()
  const personal = usePersonal()
  const [quantity, setQuantity] = useState(1)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  // Back goes to the previous page if there is one (keeps catalog filters), otherwise to the list.
  function goBack() {
    if (location.key !== 'default') navigate(-1)
    else navigate('/items')
  }

  async function run(action, successText) {
    setBusy(true)
    setNotice(null)
    try {
      await action()
      setNotice({ type: 'success', text: successText })
      refetch() // the stock may have changed
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  if (isPending) return <Spinner label="Loading medicine…" />

  if (error) {
    const notFound = error.name === 'NotFoundError'
    return (
      <StatusMessage
        tone="error"
        title={notFound ? 'Medicine not found' : 'Could not load this medicine'}
        actionLabel={notFound ? undefined : 'Try again'}
        onAction={() => refetch()}
      >
        {error.message} <Link to="/items">Back to the catalog</Link>
      </StatusMessage>
    )
  }

  const favorite = personal.isFavorite(m.id)

  return (
    <article className="details">
      <div className="details__nav">
        <button type="button" className="back-link" onClick={goBack}>
          ← Back
        </button>
        <Link to="/items" className="back-link">
          All items
        </Link>
      </div>

      {justCreated && <div className="notice notice--success">Medicine added to the catalog.</div>}

      <div className="details__layout">
        <section className="panel details__main">
          <div className="card__top">
            <Badge tone="info">{m.category}</Badge>
            {m.prescription ? <Badge tone="warning">Prescription required</Badge> : <Badge>No prescription</Badge>}
          </div>
          <h1 className="details__title">{m.name}</h1>
          <p className="details__subtitle">
            {m.form} · {m.strength}
          </p>
          <p>{m.description}</p>

          <dl className="specs">
            <dt>Active ingredient</dt>
            <dd>{m.activeIngredient}</dd>
            <dt>Manufacturer</dt>
            <dd>
              {m.manufacturer}, {m.country}
            </dd>
            <dt>Rating</dt>
            <dd>
              <Rating value={m.rating} />
            </dd>
            <dt>Added</dt>
            <dd>{formatDate(m.addedAt)}</dd>
          </dl>
        </section>

        <aside className="panel details__buy">
          <span className="price price--big">{formatPrice(m.price)}</span>
          <StockBadge inStock={m.inStock} />
          <QuantityPicker
            price={m.price}
            max={m.inStock}
            value={Math.min(quantity, Math.max(1, m.inStock))}
            onChange={setQuantity}
          />

          {user ? (
            <>
              <button
                type="button"
                className="btn"
                disabled={busy || m.inStock === 0}
                onClick={() =>
                  run(async () => {
                    await personal.buy(m, quantity)
                    setQuantity(1)
                  }, `Ordered ${quantity} package(s). See "My orders".`)
                }
              >
                {busy ? 'Saving…' : 'Buy'}
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                disabled={busy}
                onClick={() =>
                  run(
                    () => personal.toggleFavorite(m.id),
                    favorite ? 'Removed from favorites.' : 'Added to favorites.',
                  )
                }
              >
                {favorite ? '♥ In favorites' : '♡ Add to favorites'}
              </button>
            </>
          ) : (
            <p className="muted">
              <Link to="/login">Log in</Link> to buy this medicine and save it to favorites.
            </p>
          )}

          {notice && <div className={`notice notice--${notice.type}`}>{notice.text}</div>}
        </aside>
      </div>

      <AlternativesList medicineId={m.id} activeIngredient={m.activeIngredient} currentPrice={m.price} />
    </article>
  )
}
