import { useState } from 'react'
import { Link } from 'react-router-dom'
import Spinner from '../components/Spinner'
import StatusMessage from '../components/StatusMessage'
import { usePersonal } from '../hooks/usePersonal'
import { formatPrice } from '../utils/format'

// Secondary entity with full CRUD:
//  read   – the list of orders
//  update – change the number of packages
//  delete – cancel an order (the packages go back to stock)
// Orders are created on the medicine page with the Buy button (create).
export default function OrdersPage() {
  const { orders, status, error, refresh, changeQuantity, cancel } = usePersonal()
  const [drafts, setDrafts] = useState({}) // { [orderId]: number as typed }
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState(null)

  async function run(orderId, action, successText) {
    setBusyId(orderId)
    setNotice(null)
    try {
      await action()
      setNotice({ type: 'success', text: successText })
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setBusyId(null)
    }
  }

  if (status === 'idle' || status === 'loading') return <Spinner label="Loading your orders…" />

  if (status === 'error') {
    return (
      <StatusMessage tone="error" title="Could not load your orders" actionLabel="Try again" onAction={refresh}>
        {error?.message}
      </StatusMessage>
    )
  }

  return (
    <section className="orders">
      <h1>My orders</h1>
      <p className="muted">Orders are created on a medicine page. You can change the number of packages or cancel here.</p>

      {notice && <div className={`notice notice--${notice.type}`}>{notice.text}</div>}

      {orders.length === 0 ? (
        <StatusMessage tone="empty" title="No orders yet">
          <Link to="/items">Open the catalog</Link> and press Buy on a medicine.
        </StatusMessage>
      ) : (
        <ul className="order-list">
          {orders.map((order) => {
            const draft = drafts[order.id] ?? String(order.quantity)
            const busy = busyId === order.id
            return (
              <li key={order.id} className="panel order">
                <div className="order__info">
                  <Link to={`/items/${order.medicineId}`} className="order__name">
                    {order.medicineName}
                  </Link>
                  <span className="muted">
                    {formatPrice(order.unitPrice)} per package · ordered {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <strong className="price">{formatPrice(order.unitPrice * order.quantity)}</strong>
                </div>

                <div className="order__actions">
                  <label className="field order__qty">
                    <span className="field__label">Packages</span>
                    <input
                      type="number"
                      className="field__control"
                      min="1"
                      max="99"
                      value={draft}
                      disabled={busy}
                      onChange={(e) => setDrafts((d) => ({ ...d, [order.id]: e.target.value }))}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn"
                    disabled={busy}
                    onClick={() =>
                      run(
                        order.id,
                        async () => {
                          await changeQuantity(order, draft)
                          setDrafts((d) => {
                            const next = { ...d }
                            delete next[order.id]
                            return next
                          })
                        },
                        'Order updated.',
                      )
                    }
                  >
                    {busy ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger"
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm(`Cancel the order for ${order.medicineName}?`)) {
                        run(order.id, () => cancel(order), 'Order cancelled, packages returned to stock.')
                      }
                    }}
                  >
                    Cancel order
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
