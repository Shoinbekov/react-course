import { useContext } from 'react'
import { useDispatch } from 'react-redux'
import { PersonalContext } from '../context/personalContextObject'
import { invalidateAlternatives } from '../features/alternatives/alternativesSlice'
import { invalidateCatalog } from '../features/catalog/catalogSlice'
import { invalidateDashboard } from '../features/dashboard/dashboardSlice'
import { useAuth } from './useAuth'

const MAX_QUANTITY = 99

// Business-logic hook: the rules for favorites and purchases.
// Buying changes the stock, so the catalogue, dashboard and alternatives are invalidated.
export function usePersonal() {
  const ctx = useContext(PersonalContext)
  const { user } = useAuth()
  const dispatch = useDispatch()
  if (!ctx) throw new Error('usePersonal must be used inside PersonalProvider')

  const { favorites, orders, status, error, refresh, saveFavorite, placeOrder, changeOrder, removeOrder } = ctx

  const requireUser = () => {
    if (!user) throw new Error('Please log in first.')
  }

  const requireQuantity = (quantity, stock) => {
    const n = Number(quantity)
    if (!Number.isInteger(n) || n < 1 || n > MAX_QUANTITY) {
      throw new Error(`Quantity must be a whole number from 1 to ${MAX_QUANTITY}.`)
    }
    if (stock !== undefined && n > stock) throw new Error(`Only ${stock} package(s) left in stock.`)
    return n
  }

  const invalidateStock = () => {
    dispatch(invalidateCatalog())
    dispatch(invalidateDashboard())
    dispatch(invalidateAlternatives())
  }

  return {
    favorites,
    orders,
    status,
    error,
    refresh,
    isFavorite: (medicineId) => favorites.includes(Number(medicineId)),
    orderTotal: orders.reduce((sum, o) => sum + o.unitPrice * o.quantity, 0),

    async toggleFavorite(medicineId) {
      requireUser()
      await saveFavorite(medicineId, !favorites.includes(Number(medicineId)))
    },

    async buy(medicine, quantity) {
      requireUser()
      const qty = requireQuantity(quantity, medicine.inStock)
      await placeOrder(medicine.id, qty)
      invalidateStock()
    },

    async changeQuantity(order, quantity) {
      requireUser()
      const qty = requireQuantity(quantity)
      if (qty === order.quantity) throw new Error('The quantity is the same as before.')
      await changeOrder(order.id, qty)
      invalidateStock()
    },

    async cancel(order) {
      requireUser()
      await removeOrder(order.id)
      invalidateStock()
    },
  }
}
