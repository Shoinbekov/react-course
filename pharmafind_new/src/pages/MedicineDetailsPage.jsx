import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import AlternativesList from '../components/AlternativesList'
import Badge from '../components/Badge'
import QuantityPicker from '../components/QuantityPicker'
import Rating from '../components/Rating'
import Spinner from '../components/Spinner'
import StatusMessage from '../components/StatusMessage'
import StockBadge from '../components/StockBadge'
import { useMedicine } from '../hooks/useMedicineQueries'
import { formatDate, formatPrice } from '../utils/format'

export default function MedicineDetailsPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const justCreated = location.state?.created === true
  const { data: m, error, isPending, refetch } = useMedicine(id)

  // Back goes to the previous page if there is one (keeps catalog filters), otherwise to the list.
  function goBack() {
    if (location.key !== 'default') navigate(-1)
    else navigate('/items')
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
          {/* key: a new medicine → a fresh QuantityPicker with quantity = 1 */}
          <QuantityPicker key={m.id} price={m.price} max={m.inStock} />
        </aside>
      </div>

      <AlternativesList medicineId={m.id} activeIngredient={m.activeIngredient} currentPrice={m.price} />
    </article>
  )
}
