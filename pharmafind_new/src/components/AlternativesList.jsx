import { Link } from 'react-router-dom'
import { useAlternatives } from '../hooks/useAlternativesData'
import { formatPrice } from '../utils/format'
import Spinner from './Spinner'

// "Same active ingredient — other manufacturers". Data comes from the cached hook.
export default function AlternativesList({ medicineId, activeIngredient, currentPrice }) {
  const { data: items = [], isPending, isError } = useAlternatives(medicineId, activeIngredient)

  return (
    <section className="panel">
      <h2 className="panel__title">Same ingredient, other manufacturers</h2>
      {isPending && <Spinner label="Looking for alternatives…" />}
      {!isPending && isError && <p className="muted">Could not load alternatives.</p>}
      {!isPending && !isError && items.length === 0 && (
        <p className="muted">No other offers with {activeIngredient}.</p>
      )}
      {!isPending && items.length > 0 && (
        <ul className="alternatives">
          {items.map((item) => (
            <li key={item.id} className="alternatives__item">
              <Link to={`/items/${item.id}`}>{item.name}</Link>
              <span className="muted">{item.manufacturer}</span>
              <span className={item.price < currentPrice ? 'price price--cheaper' : 'price'}>
                {formatPrice(item.price)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
