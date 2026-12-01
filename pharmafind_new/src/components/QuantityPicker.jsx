import { formatPrice } from '../utils/format'

// Controlled counter: the parent owns the value, so it can be used when buying.
export default function QuantityPicker({ price, max, value, onChange }) {
  if (max === 0) return <p className="muted">Not available right now.</p>

  return (
    <div className="quantity">
      <span className="field__label">Packages</span>
      <div className="quantity__row">
        <button
          type="button"
          className="quantity__btn"
          onClick={() => onChange(value - 1)}
          disabled={value <= 1}
          aria-label="Less"
        >
          −
        </button>
        <span className="quantity__value">{value}</span>
        <button
          type="button"
          className="quantity__btn"
          onClick={() => onChange(value + 1)}
          disabled={value >= max}
          aria-label="More"
        >
          +
        </button>
        <span className="quantity__total">
          Total: <strong>{formatPrice(price * value)}</strong>
        </span>
      </div>
    </div>
  )
}
